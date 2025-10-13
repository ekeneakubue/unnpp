"use client";

import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = {
	href: string;
	children: ReactNode;
	className?: string;
	toggleId: string;
};

export default function NavLink({ href, children, className, toggleId }: Props) {
	return (
		<Link
			href={href}
			className={className}
			onClick={() => {
				const el = document.getElementById(toggleId) as HTMLInputElement | null;
				if (el && el.type === 'checkbox') el.checked = false;
			}}
		>
			{children}
		</Link>
	);
}


