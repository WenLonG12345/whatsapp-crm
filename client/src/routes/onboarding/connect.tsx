import { createFileRoute } from "@tanstack/react-router";
import { ConnectStep } from "../../components/onboarding/ConnectStep";

export const Route = createFileRoute("/onboarding/connect")({
	component: ConnectStep,
});
