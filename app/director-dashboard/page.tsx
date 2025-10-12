"use client";

import { useState, useEffect } from 'react';

interface Company {
  id: string;
  name: string;
  projectTitle: string | null;
  email: string | null;
  phone: string | null;
  ppSupervisorName: string | null;
  awardLetterUrl: string | null;
  acceptanceLetterUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Supervisor {
  id: string;
  email: string;
  name: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
}

interface DashboardStats {
  totalCompanies: number;
  activeSupervisors: number;
  pendingProjects: number;
  completedProjects: number;
  totalProjects: number;
  projectsNeedingAttention: number;
}

export default function DirectorDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCompanies: 0,
    activeSupervisors: 0,
    pendingProjects: 0,
    completedProjects: 0,
    totalProjects: 0,
    projectsNeedingAttention: 0,
  });
  const [recentCompanies, setRecentCompanies] = useState<Company[]>([]);
  const [supervisorWorkload, setSupervisorWorkload] = useState<{name: string, count: number}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch companies and supervisors data
      const [companiesRes, supervisorsRes] = await Promise.all([
        fetch('/api/companies'),
        fetch('/api/pp-supervisors')
      ]);

      if (companiesRes.ok && supervisorsRes.ok) {
        const companiesData = await companiesRes.json();
        const supervisorsData = await supervisorsRes.json();

        if (companiesData.ok && supervisorsData.ok) {
          const companies = companiesData.companies || [];
          const supervisors = supervisorsData.supervisors || [];

          // Calculate stats
          const totalCompanies = companies.length;
          const activeSupervisors = supervisors.filter((s: Supervisor) => s.isActive).length;

          // Projects logic: companies with projectTitle are considered projects
          const companiesWithProjects = companies.filter((c: Company) => c.projectTitle);
          const totalProjects = companiesWithProjects.length;
          const pendingProjects = companiesWithProjects.filter((c: Company) =>
            !c.awardLetterUrl || !c.acceptanceLetterUrl
          ).length;
          const completedProjects = companiesWithProjects.filter((c: Company) =>
            c.awardLetterUrl && c.acceptanceLetterUrl
          ).length;

          // Projects needing attention (pending projects that are older than 30 days)
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          const projectsNeedingAttention = companiesWithProjects.filter((c: Company) =>
            (!c.awardLetterUrl || !c.acceptanceLetterUrl) &&
            new Date(c.createdAt) < thirtyDaysAgo
          ).length;

          setStats({
            totalCompanies,
            activeSupervisors,
            pendingProjects,
            completedProjects,
            totalProjects,
            projectsNeedingAttention,
          });

          // Calculate supervisor workload
          const workloadMap = new Map<string, number>();
          companiesWithProjects.forEach((company: Company) => {
            const supervisorName = company.ppSupervisorName || 'Unassigned';
            workloadMap.set(supervisorName, (workloadMap.get(supervisorName) || 0) + 1);
          });

          const workloadArray = Array.from(workloadMap.entries())
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

          setSupervisorWorkload(workloadArray);

          // Get recent companies (last 5)
          setRecentCompanies(companies.slice(0, 5));
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    title,
    value,
    subtitle,
    icon,
    color,
    trend
  }: {
    title: string;
    value: number | string;
    subtitle?: string;
    icon: React.ReactNode;
    color: string;
    trend?: string;
  }) => (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${loading ? 'animate-pulse' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-3xl font-bold ${color}`}>
            {loading ? '...' : typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
          {trend && (
            <p className="text-sm text-gray-500 mt-1">{trend}</p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color.replace('text-', 'bg-').replace('-600', '-100')}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Director Dashboard</h1>
          <p className="text-gray-600 mt-1">Operational oversight and management control</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800"
        >
          Refresh Data
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Projects"
          value={stats.totalProjects}
          subtitle={`${stats.completedProjects} completed`}
          icon={
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
          color="text-blue-600"
        />

        <StatCard
          title="Team Supervisors"
          value={stats.activeSupervisors}
          subtitle="Currently active"
          icon={
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          color="text-green-600"
        />

        <StatCard
          title="Pending Projects"
          value={stats.pendingProjects}
          subtitle={`${stats.projectsNeedingAttention} need attention`}
          icon={
            <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="text-amber-600"
        />

        <StatCard
          title="Completion Rate"
          value={`${stats.totalProjects > 0 ? Math.round((stats.completedProjects / stats.totalProjects) * 100) : 0}%`}
          subtitle={`${stats.completedProjects}/${stats.totalProjects} completed`}
          icon={
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="text-purple-600"
        />
      </div>

      {/* Management Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Supervisor Workload */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Supervisor Workload</h3>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : supervisorWorkload.length === 0 ? (
              <p className="text-gray-500 text-sm">No supervisor workload data</p>
            ) : (
              <div className="space-y-3">
                {supervisorWorkload.map((supervisor, index) => (
                  <div key={supervisor.name} className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                      index === 0 ? 'bg-red-500' :
                      index === 1 ? 'bg-orange-500' :
                      index === 2 ? 'bg-yellow-500' :
                      'bg-gray-400'
                    }`}>
                      {supervisor.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{supervisor.name}</p>
                      <p className="text-sm text-gray-500">{supervisor.count} projects</p>
                    </div>
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          index === 0 ? 'bg-red-500' :
                          index === 1 ? 'bg-orange-500' :
                          index === 2 ? 'bg-yellow-500' :
                          'bg-gray-400'
                        }`}
                        style={{ width: `${Math.min(100, (supervisor.count / Math.max(...supervisorWorkload.map(s => s.count))) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Projects</h3>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentCompanies.filter(c => c.projectTitle).length === 0 ? (
              <p className="text-gray-500 text-sm">No projects found</p>
            ) : (
              <div className="space-y-3">
                {recentCompanies.filter(c => c.projectTitle).slice(0, 3).map((company) => (
                  <div key={company.id} className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{company.name}</p>
                      <p className="text-sm text-gray-500">{company.projectTitle}</p>
                    </div>
                    <div className={`px-2 py-1 text-xs rounded-full ${
                      company.awardLetterUrl && company.acceptanceLetterUrl
                        ? 'bg-green-100 text-green-800'
                        : company.awardLetterUrl
                        ? 'bg-blue-100 text-blue-800'
                        : new Date(company.createdAt) < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                        ? 'bg-red-100 text-red-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {company.awardLetterUrl && company.acceptanceLetterUrl
                        ? 'Complete'
                        : company.awardLetterUrl
                        ? 'In Progress'
                        : new Date(company.createdAt) < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                        ? 'Overdue'
                        : 'Pending'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Management Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Management Actions</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-2 gap-3">
              <button className="inline-flex items-center justify-center px-4 py-3 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Assign Projects
              </button>
              <button className="inline-flex items-center justify-center px-4 py-3 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Generate Report
              </button>
              <button className="inline-flex items-center justify-center px-4 py-3 bg-purple-600 text-white text-sm font-medium rounded-md hover:bg-purple-700">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 9l6-6m0 0v6m0-6h-6" />
                </svg>
                Export Data
              </button>
              <button className="inline-flex items-center justify-center px-4 py-3 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Settings
              </button>
            </div>
          </div>
        </div>

        {/* Alerts & Notifications */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Alerts & Notifications</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {stats.projectsNeedingAttention > 0 && (
                <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-md">
                  <svg className="w-5 h-5 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-red-800">Projects Need Attention</p>
                    <p className="text-sm text-red-700">{stats.projectsNeedingAttention} projects are overdue</p>
                  </div>
                </div>
              )}

              {stats.pendingProjects > 5 && (
                <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-md">
                  <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-yellow-800">High Pending Workload</p>
                    <p className="text-sm text-yellow-700">{stats.pendingProjects} projects awaiting completion</p>
                  </div>
                </div>
              )}

              {supervisorWorkload.length > 0 && supervisorWorkload[0]?.count > 10 && (
                <div className="flex items-start space-x-3 p-3 bg-orange-50 rounded-md">
                  <svg className="w-5 h-5 text-orange-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-orange-800">Supervisor Overload</p>
                    <p className="text-sm text-orange-700">{supervisorWorkload[0].name} has {supervisorWorkload[0].count} projects</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


