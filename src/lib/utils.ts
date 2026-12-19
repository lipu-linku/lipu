import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function keys<T extends object>(o: T): (keyof T)[] {
	return Object.keys(o) as (keyof T)[];
}

export function entries<K extends PropertyKey, V>(obj: Record<K, V>): [K, V][] {
	return Object.entries(obj) as [K, V][];
}

export function fromEntries<K extends PropertyKey, V>(arr: [K, V][]): Record<K, V> {
	return Object.fromEntries(arr) as Record<K, V>;
}

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export async function copy(text: string) {
	try {
		await navigator.clipboard.writeText(text);
	} catch {
		window.prompt("Clipboard unavailable. Copy this text:", text);
	}
}

export type WithoutChild<T> = T extends { child?: any } ? Omit<T, "child"> : T;
export type WithoutChildren<T> = T extends { children?: any } ? Omit<T, "children"> : T;
export type WithoutChildrenOrChild<T> = WithoutChildren<WithoutChild<T>>;
export type WithElementRef<T, U extends HTMLElement = HTMLElement> = T & {
	ref?: U | null;
};
