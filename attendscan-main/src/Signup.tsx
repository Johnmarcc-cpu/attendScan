import React, { useState, useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";

// --- INTERFACES ---
interface StudentFormData {
  firstName: string;
  lastName: string;
  middleInitial: string;
  email: string;
  studentId: string;
}

interface InstructorFormData {
  firstName: string;
  lastName: string;
  middleInitial: string;
  email: string;
}

interface Errors {
  [key: string]: string;
}

function Signup() {
  // --- STATE ---
  const [step, setStep] = useState<"signup" | "otp">("signup");
  const [generatedOtp, setGeneratedOtp] = useState<string>("");
  const [otpInput, setOtpInput] = useState<string[]>(new Array(6).fill(""));
  const [otpError, setOtpError] = useState<string>("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [emailForVerification, setEmailForVerification] = useState<string>("");

  // State for the resend countdown timer
  const [resendTimer, setResendTimer] = useState(0);

  const [selectedRole, setSelectedRole] = useState("student");
  const [studentFormData, setStudentFormData] = useState<StudentFormData>({
    firstName: "",
    lastName: "",
    middleInitial: "",
    email: "",
    studentId: "",
  });

  const [instructorFormData, setInstructorFormData] =
    useState<InstructorFormData>({
      firstName: "",
      lastName: "",
      middleInitial: "",
      email: "",
    });
    
  const [shouldRedirectToLogin, setShouldRedirectToLogin] = useState(false);
  const [goToLoginPageNow, setGoToLoginPageNow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [isFormValid, setIsFormValid] = useState(false);

  // useEffect for form validation
  useEffect(() => {
    if (selectedRole === "student") {
      setIsFormValid(
        !!studentFormData.firstName.trim() &&
          !!studentFormData.lastName.trim() &&
          !!studentFormData.email.trim() &&
          !!studentFormData.studentId.trim()
      );
    } else { // Instructor validation
      setIsFormValid(
        !!instructorFormData.firstName.trim() &&
          !!instructorFormData.lastName.trim() &&
          !!instructorFormData.email.trim()
      );
    }
  }, [selectedRole, studentFormData, instructorFormData]);

  // useEffect to handle the countdown timer
  useEffect(() => {
    let interval: number; 
    if (step === 'otp' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prevTimer => prevTimer - 1);
      }, 1000);
    }
    // Cleanup interval on component unmount or step change
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  const handleRoleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedRole(event.target.value);
    setErrors({});
    setStudentFormData({ firstName: "", lastName: "", middleInitial: "", email: "", studentId: "" });
    setInstructorFormData({ firstName: "", lastName: "", middleInitial: "", email: "" });
  };

  const handleStudentInputChange = ( e: React.ChangeEvent<HTMLInputElement> ) => {
    const { name, value } = e.target;
    setStudentFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleInstructorInputChange = ( e: React.ChangeEvent<HTMLInputElement> ) => {
    const { name, value } = e.target;
    setInstructorFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors: Errors = {};
    if (selectedRole === "student") {
      if (!studentFormData.firstName.trim()) newErrors.firstName = "First Name is required";
      if (!studentFormData.lastName.trim()) newErrors.lastName = "Last Name is required";
      if (!studentFormData.email.trim()) {
        newErrors.email = "Email Address is required";
      } else if (!/\S+@\S+\.\S+/.test(studentFormData.email)) {
        newErrors.email = "Email address is invalid";
      }
      if (!studentFormData.studentId.trim()) newErrors.studentId = "Student ID is required";
    } else { // Instructor validation
      if (!instructorFormData.firstName.trim()) newErrors.firstName = "First Name is required";
      if (!instructorFormData.lastName.trim()) newErrors.lastName = "Last Name is required";
      if (!instructorFormData.email.trim()) {
        newErrors.email = "Email Address is required";
      } else if (!/\S+@\S+\.\S+/.test(instructorFormData.email)) {
        newErrors.email = "Email address is invalid";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (validateForm()) {
      const userEmail = selectedRole === "student" ? studentFormData.email : instructorFormData.email;
      setEmailForVerification(userEmail); 

      const mockOtp = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(mockOtp);
      
      setStep("otp");
      setResendTimer(60); // Start the timer

      // Show OTP in alert for demo purposes
      alert(`Mock Email Sent!\n\nFor demo purposes, your OTP is: ${mockOtp}\n\nIn a real app, this would be sent to ${userEmail}`);
    }
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value;
    if (/^[0-9]$/.test(value) || value === "") {
      const newOtpInput = [...otpInput];
      newOtpInput[index] = value;
      setOtpInput(newOtpInput);
      if (value !== "" && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && otpInput[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = () => {
    setOtpError("");
    const enteredOtp = otpInput.join("");
    if (enteredOtp.length !== 6) {
      setOtpError("Please enter the complete 6-digit code.");
      return;
    }
    if (enteredOtp === generatedOtp) {
      alert("Email verified successfully!");
      setShouldRedirectToLogin(true);
    } else {
      setOtpError("The code you entered is incorrect. Please try again.");
    }
  };

  // Function to handle resending OTP
  const handleResendOtp = () => {
    if (resendTimer > 0) return; // Prevent resend if timer is active
    
    const newMockOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newMockOtp);
    setOtpInput(new Array(6).fill("")); // Clear input fields
    setOtpError("");
    
    // Show new OTP in alert
    alert(`A new OTP has been sent.\n\nYour new code is: ${newMockOtp}`);
    
    setResendTimer(60); // Restart the timer
  };

  if (shouldRedirectToLogin || goToLoginPageNow) {
    return <Navigate to="/Login" />;
  }
  
  const isOtpComplete = otpInput.join("").length === 6;

  return (
    <section className="signup px-5 py-10 mx-auto my-10 rounded-3xl shadow-lg text-black bg-gray-100 sm:px-10 sm:my-15 sm:w-11/12 md:px-15 md:my-20 md:w-3/4 lg:px-20 lg:my-20 lg:w-2/3 xl:px-24 xl:my-24 xl:w-1/2">
      {step === "otp" ? (
        // --- OTP VERIFICATION SCREEN (STYLED TO MATCH SCREENSHOT) ---
        <div className="flex flex-col items-center p-5">
            <h2 className="text-2xl font-bold mb-2">Email Verification</h2>
            <p className="text-gray-600 text-center mb-4">
                We've sent a 6-digit code to
                <br />
                <strong className="break-all">{emailForVerification}</strong>
            </p>

            <p className="w-full text-left text-sm font-medium text-gray-700 mt-4">Enter verification code</p>
            <div className="flex justify-center gap-2 my-2">
                {otpInput.map((data, index) => (
                <input 
                  key={index} 
                  type="text" 
                  maxLength={1} 
                  value={data} 
                  ref={(el) => { inputRefs.current[index] = el; }} 
                  onChange={(e) => handleOtpChange(e, index)} 
                  onKeyDown={(e) => handleOtpKeyDown(e, index)} 
                  className="w-12 h-14 text-center text-2xl font-semibold bg-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900" 
                />
                ))}
            </div>

            {otpError && <p className="text-red-500 text-sm mt-2">{otpError}</p>}
            
            <button 
              onClick={handleVerifyOtp} 
              disabled={!isOtpComplete} 
              className={`text-center w-full p-3 mt-6 cursor-pointer rounded-lg text-white font-semibold ${
                isOtpComplete ? "bg-gray-600 hover:bg-gray-700" : "bg-gray-400 cursor-not-allowed"
              }`}
            >
              Verify Code
            </button>
            
            <div className="mt-6 text-sm text-gray-500">
              Didn't receive the code?
            </div>
            {resendTimer > 0 ? (
              <button disabled className="flex items-center justify-center w-40 p-2 mt-2 text-gray-500 bg-gray-200 rounded-full cursor-not-allowed">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
                Resend in {resendTimer}s
              </button>
            ) : (
              <button onClick={handleResendOtp} className="text-gray-800 font-semibold hover:underline mt-2">
                Resend Code
              </button>
            )}

            <button onClick={() => setGoToLoginPageNow(true)} className="font-semibold text-center cursor-pointer mt-6 text-gray-700 hover:underline">
              Back to Login
            </button>
            
            <div className="w-full p-4 mt-8 bg-yellow-100 border border-yellow-300 rounded-lg text-sm text-yellow-800 text-center">
              <strong>Demo Mode:</strong> Check the alert popup for the OTP code. In production, this would be sent to your email.
            </div>
        </div>
      ) : (
        // --- SIGNUP FORM SCREEN ---
        <>
          <div className="title-header p-5">
            <h2 className="text-center font-extrabold text-xl sm:text-2xl md:text-3xl">Daily Attendance</h2>
            <p className="text-center text-base m-2 sm:text-lg md:text-xl">Select your role and enter your details to continue</p>
          </div>
          <div className="select-role my-4">
            <p>Select Role</p>
            <select 
              name="role-selector" 
              id="role-selector" 
              className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
              value={selectedRole} 
              onChange={handleRoleChange}
            >
              <option value="student">🎓 Student</option>
              <option value="instructor">👤 Admin/Instructor</option>
            </select>
          </div>
          <form onSubmit={handleSubmit}>
            {selectedRole === "student" ? 
                (<>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p>First Name</p>
                      <input 
                        type="text" 
                        name="firstName" 
                        placeholder="First name" 
                        className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
                        value={studentFormData.firstName} 
                        onChange={handleStudentInputChange} 
                        required 
                      />
                      {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                    </div>
                    <div>
                      <p>Last Name</p>
                      <input 
                        type="text" 
                        name="lastName" 
                        placeholder="Last name" 
                        className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
                        value={studentFormData.lastName} 
                        onChange={handleStudentInputChange} 
                        required 
                      />
                      {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                    </div>
                  </div>
                  <div>
                    <p className="mt-4">Middle Initial (Optional)</p>
                    <input 
                      type="text" 
                      name="middleInitial" 
                      placeholder="M" 
                      maxLength={1} 
                      className="w-16 bg-gray-200 rounded-lg p-3 mt-1 uppercase" 
                      value={studentFormData.middleInitial} 
                      onChange={handleStudentInputChange} 
                    />
                  </div>
                  <div className="mt-4">
                    <p>Email Address</p>
                    <input 
                      type="email" 
                      name="email" 
                      placeholder="your.email@example.com" 
                      className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
                      value={studentFormData.email} 
                      onChange={handleStudentInputChange} 
                      required 
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>
                  <div className="mt-4">
                    <p>Student ID</p>
                    <input 
                      type="text" 
                      name="studentId" 
                      placeholder="12345678" 
                      className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
                      value={studentFormData.studentId} 
                      onChange={handleStudentInputChange} 
                      required 
                    />
                    {errors.studentId && <p className="text-red-500 text-sm mt-1">{errors.studentId}</p>}
                  </div>
                </>) : 
                (<>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p>First Name</p>
                      <input 
                        type="text" 
                        name="firstName" 
                        placeholder="First name" 
                        className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
                        value={instructorFormData.firstName} 
                        onChange={handleInstructorInputChange} 
                        required 
                      />
                      {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                    </div>
                    <div>
                      <p>Last Name</p>
                      <input 
                        type="text" 
                        name="lastName" 
                        placeholder="Last name" 
                        className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
                        value={instructorFormData.lastName} 
                        onChange={handleInstructorInputChange} 
                        required 
                      />
                      {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                    </div>
                  </div>
                  <div>
                    <p className="mt-4">Middle Initial (Optional)</p>
                    <input 
                      type="text" 
                      name="middleInitial" 
                      placeholder="M" 
                      maxLength={1} 
                      className="w-16 bg-gray-200 rounded-lg p-3 mt-1 uppercase" 
                      value={instructorFormData.middleInitial} 
                      onChange={handleInstructorInputChange} 
                    />
                  </div>
                  <div className="mt-4">
                    <p>Email Address</p>
                    <input 
                      type="email" 
                      name="email" 
                      placeholder="your.email@example.com" 
                      className="w-full bg-gray-200 rounded-lg p-3 mt-1" 
                      value={instructorFormData.email} 
                      onChange={handleInstructorInputChange} 
                      required 
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>
                </>)
            }
            <button 
              type="submit" 
              className={`text-center w-full p-3 mt-7 cursor-pointer rounded-lg text-white font-semibold ${
                isFormValid ? "bg-gray-900 hover:bg-gray-800" : "bg-gray-400 cursor-not-allowed"
              }`} 
              disabled={!isFormValid}
            >
              Continue
            </button>
          </form>
          <button 
            onClick={() => setGoToLoginPageNow(true)} 
            className="text-center w-full p-3 cursor-pointer underline mt-4 text-gray-600 hover:text-gray-800"
          >
            I already have an account.
          </button>
        </>
      )}
    </section>
  );
}

export default Signup;