import { createFileRoute } from "@tanstack/react-router";
import { FinishStep } from "../../components/onboarding/FinishStep";

export const Route = createFileRoute("/onboarding/finish")({
	component: FinishStep,
});
