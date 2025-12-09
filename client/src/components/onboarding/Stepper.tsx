import { Check } from "lucide-react";

interface StepperProps {
	currentStep: number;
	steps: string[];
}

export function Stepper({ currentStep, steps }: StepperProps) {
	return (
		<div className="w-full py-8">
			<div className="flex items-center justify-between">
				{steps.map((step, index) => (
					<div key={index} className="flex items-center flex-1">
						<div className="flex flex-col items-center">
							<div
								className={`
                  w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm
                  ${
										index < currentStep
											? "bg-green-600 text-white"
											: index === currentStep
												? "bg-blue-600 text-white"
												: "bg-gray-200 text-gray-500"
									}
                `}
							>
								{index < currentStep ? (
									<Check className="w-5 h-5" />
								) : (
									<span>{index + 1}</span>
								)}
							</div>
							<span
								className={`
                  mt-2 text-xs font-medium
                  ${index <= currentStep ? "text-gray-900" : "text-gray-400"}
                `}
							>
								{step}
							</span>
						</div>
						{index < steps.length - 1 && (
							<div
								className={`
                  flex-1 h-0.5 mx-4
                  ${index < currentStep ? "bg-green-600" : "bg-gray-200"}
                `}
							/>
						)}
					</div>
				))}
			</div>
		</div>
	);
}
