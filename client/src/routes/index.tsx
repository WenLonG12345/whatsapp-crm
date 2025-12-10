import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useSession } from "../lib/auth";

export const Route = createFileRoute("/")({
	component: RootPage,
});

function RootPage() {
	const { data: session, isPending } = useSession();

	if (isPending) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<Loader2 className="h-8 w-8 animate-spin text-blue-600" />
			</div>
		);
	}

	if (session) {
		return <Navigate to="/inbox" />;
	}

	return <Navigate to="/login" />;
}
