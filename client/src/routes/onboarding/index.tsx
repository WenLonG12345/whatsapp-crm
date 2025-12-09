import { createFileRoute } from "@tanstack/react-router";
import { WelcomeStep } from "../../components/onboarding/WelcomeStep";

export const Route = createFileRoute("/onboarding/")({
	component: WelcomeStep,
});
