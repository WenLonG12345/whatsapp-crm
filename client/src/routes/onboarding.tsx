import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Stepper } from "../components/onboarding/Stepper";

export const Route = createFileRoute("/onboarding")({
	component: OnboardingLayout,
});

const STEPS = ["Welcome", "Connect", "Webhook", "Finish"];

function OnboardingLayout() {
	const { pathname } = Route.useMatch();

	// Determine current step based on pathname
	let currentStep = 0;
	if (pathname.includes("/connect")) currentStep = 1;
	else if (pathname.includes("/webhook")) currentStep = 2;
	else if (pathname.includes("/finish")) currentStep = 3;

	return (
		<div className="min-h-screen bg-gray-50">
			<div className="max-w-4xl mx-auto px-4 py-8">
				<Stepper currentStep={currentStep} steps={STEPS} />
				<div className="mt-8">
					<Outlet />
				</div>
			</div>
		</div>
	);
}
