import { createFileRoute } from "@tanstack/react-router";
import { WebhookStep } from "../../components/onboarding/WebhookStep";

export const Route = createFileRoute("/onboarding/webhook")({
	component: WebhookStep,
});
