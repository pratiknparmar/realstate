import React from 'react'
import CustomStepper from './Stepper'

const CreateListingStepper = ({steps, activeStep, handleBackButton, propertyType} : {steps: string[], activeStep: number, handleBackButton: () => void , propertyType:string}) => {
    
    return (
        <div className="bg-[#1c1c1c] flex flex-col items-center pt-2 md:p-0 space-y-5">
            
            {/* Stepper */}
            <CustomStepper steps={steps} activeStep={activeStep} />

            {/* Back button + Step label */}
            <div className="flex md:p-6 flex-row items-center md:w-1/2 lg:w-full md:max-w-3xl lg:max-w-full lg:px-[7.5rem] text-white">
                <button
                    onClick={handleBackButton}
                    className="bg-[#353537] hidden md:block px-4 py-2 mr-10 lg:mr-40 rounded-full hover:bg-gray-600 transition"
                >
                    Back
                </button>
                <h1 className="text-xl px-5 pb-4 font-medium lg:absolute lg:left-1/2 lg:transform lg:-translate-x-1/2 ">
                    <div className='justify-center flex text-center'>
                        {
                            activeStep === 2 ? propertyType : steps[activeStep - 1]
                        }
                    </div>
                    {/* {activeStep === 3 ? (<div className='mt-2 text-sm font-normal md:hidden'>Enter the nearest intersection if you <br /> prefer not to share your exact address</div>) : ''} */}
                    {activeStep === 3 ? (<div className='mt-2 text-sm font-normal hidden md:block'>Enter the nearest intersection if you prefer not to share your exact address</div>) : ''}
                </h1>
            </div>
        </div>
    )
}

export default CreateListingStepper