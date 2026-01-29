import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  loginAdminThunk,
  verifyOtpThunk,
  forgotPasswordThunk,
  resetPasswordThunk,
  clearMessage,
} from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/Loader";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaEnvelope,
  FaLock,
  FaKey,
  FaArrowLeft,
  FaShieldAlt,
  FaUserShield,
  FaRocket,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
} from "react-icons/fa";

// ASSETS
import rafiaMark from "../../assets/rafia_world02.png";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { loading, error, message } = useSelector((s) => s.auth);

  useEffect(() => {
    return () => dispatch(clearMessage());
  }, [dispatch]);

  const isReversed = mode === "forgot" || mode === "reset";

  /* =========================
      PROGRESS STEPS
  ========================== */
  const steps = [
    { key: "forgot", label: "Email" },
    { key: "reset", label: "Verification" },
  ];
  const currentStepIndex = mode === "forgot" ? 0 : mode === "reset" ? 1 : -1;

  /* =========================
      HANDLERS
  ========================== */
  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginAdminThunk({ email, password }));
    if (res.meta.requestStatus === "fulfilled") {
      setPassword("");
      setOtp("");
      setMode("verifyOtp");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const res = await dispatch(verifyOtpThunk({ email, otp }));
    if (res.meta.requestStatus === "fulfilled") {
      navigate("/admin/dashboard");
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    const res = await dispatch(forgotPasswordThunk({ email }));
    if (res.meta.requestStatus === "fulfilled") {
      setOtp("");
      setPassword("");
      setMode("reset");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const res = await dispatch(resetPasswordThunk({ email, otp, newPassword: password }));
    if (res.meta.requestStatus === "fulfilled") {
      setTimeout(() => {
        dispatch(clearMessage());
        setMode("login");
        setEmail("");
        setPassword("");
        setOtp("");
      }, 1500);
    }
  };

  const onSubmit = (e) => {
    if (mode === "login") handleLogin(e);
    else if (mode === "verifyOtp") handleVerifyOtp(e);
    else if (mode === "forgot") handleForgotPassword(e);
    else if (mode === "reset") handleResetPassword(e);
  };

  return (
    <div className="min-h-screen w-full bg-[#fbf9f6] font-sans overflow-x-hidden relative flex items-center justify-center py-10 lg:py-0">
      
      {/* 1. ANIMATED BACKGROUND ELEMENTS */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{
            backgroundImage: `radial-gradient(#4b2e1a 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}
        />
        
        {/* Floating Blobs */}
        <motion.div 
          animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute top-[-10%] left-[-5%] w-[300px] lg:w-[600px] h-[300px] lg:h-[600px] bg-[#e6d8c0] rounded-full blur-[120px] opacity-40" 
        />
        
        {/* Floating Particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              y: [0, -100, 0],
              opacity: [0.1, 0.3, 0.1],
              scale: [1, 1.2, 1]
            }}
            transition={{ 
              duration: 10 + i * 2, 
              repeat: Infinity, 
              delay: i * 1.5 
            }}
            className="absolute bg-[#4b2e1a]/10 rounded-full"
            style={{
              width: `${20 + i * 10}px`,
              height: `${20 + i * 10}px`,
              left: `${15 * i}%`,
              top: `${20 * i}%`
            }}
          />
        ))}
      </div>

      {/* 2. MAIN RESPONSIVE CONTAINER */}
      <div className="relative w-full max-w-[1100px] min-h-[600px] lg:h-[700px] flex flex-col lg:flex-row items-center z-10 p-4 sm:p-6 lg:p-0">
        
        {/* BRANDING PANEL - Absolute on LG, Normal on Mobile */}
        <motion.div 
          animate={{ x: isReversed ? "100%" : "0%" }}
          transition={{ type: "spring", damping: 25, stiffness: 120 }}
          className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 lg:p-12 text-center lg:absolute lg:left-0 lg:h-full z-0 mb-8 lg:mb-0"
        >
          <div className="relative mb-6 lg:mb-10">
             <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                className="absolute -inset-6 lg:-inset-10 border border-dashed border-[#a68d71]/20 rounded-full"
              />
            <img src={rafiaMark} alt="Logo" className="w-24 lg:w-36 h-auto relative z-10 opacity-90" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-black text-[#4b2e1a] tracking-tighter mb-4">
            RAFIA <span className="text-[#a68d71] font-light">WORLD</span>
          </h1>
          <p className="text-[#6b4a2e]/60 text-sm lg:text-base font-medium max-w-[280px] leading-relaxed">
            Industrial intelligence platform for secure B2B global sourcing.
          </p>
          <div className="mt-8 lg:mt-12 flex gap-8 opacity-30 hidden sm:flex">
              <FaShieldAlt className="text-xl" />
              <FaUserShield className="text-xl" />
              <FaRocket className="text-xl" />
          </div>
        </motion.div>

        {/* FORM PANEL - Absolute on LG, Normal on Mobile */}
        <motion.div 
          animate={{ x: isReversed ? "0%" : "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 120 }}
          className="w-full lg:w-1/2 flex items-center justify-center lg:h-full z-10"
        >
          <div className="w-full max-w-[440px] relative">
            
            {/* PROGRESS STEPPER */}
            <AnimatePresence>
              {isReversed && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute -top-12 left-0 w-full flex gap-2 px-2"
                >
                  {steps.map((s, idx) => (
                    <div key={s.key} className="flex-1">
                      <div className={`h-1 rounded-full transition-all duration-500 ${idx <= currentStepIndex ? 'bg-[#4b2e1a]' : 'bg-gray-200'}`} />
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] lg:rounded-[3rem] shadow-[0_40px_80px_-20px_rgba(75,46,26,0.15)] border border-white p-8 lg:p-14"
              >
                <form onSubmit={onSubmit}>
                  <header className="mb-8 lg:mb-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#a68d71] block mb-2">Security Terminal</span>
                    <h2 className="text-3xl lg:text-4xl font-bold text-[#4b2e1a]">
                      {mode === "login" ? "Sign In" : mode === "verifyOtp" ? "Verify" : mode === "forgot" ? "Recovery" : "Update"}
                    </h2>
                  </header>

                  <div className="space-y-4">
                    {(mode === "login" || mode === "forgot" || mode === "reset") && (
                      <div className="relative group">
                        <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#4b2e1a] transition-colors" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-[#fcfaf7] border border-[#ece1d1] rounded-2xl py-4 lg:py-4.5 pl-12 pr-4 outline-none focus:border-[#4b2e1a] transition-all text-sm"
                          placeholder="Admin Email"
                        />
                      </div>
                    )}

                    {(mode === "login" || mode === "reset") && (
                      <div className="relative group">
                        <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#4b2e1a] transition-colors" />
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full bg-[#fcfaf7] border border-[#ece1d1] rounded-2xl py-4 lg:py-4.5 pl-12 pr-12 outline-none focus:border-[#4b2e1a] transition-all text-sm"
                          placeholder="Password"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                          {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                        </button>
                      </div>
                    )}

                    {(mode === "verifyOtp" || mode === "reset") && (
                      <div className="relative group">
                        <FaKey className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-[#4b2e1a] transition-colors" />
                        <input
                          type="text"
                          required
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          className="w-full bg-[#fcfaf7] border border-[#ece1d1] rounded-2xl py-4 lg:py-4.5 pl-12 pr-4 outline-none focus:border-[#4b2e1a] font-mono tracking-[0.4em] text-center text-sm"
                          placeholder="••••••"
                        />
                      </div>
                    )}
                  </div>

                  <AnimatePresence>
                    {(error || message) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className={`mt-6 p-4 rounded-2xl text-[12px] font-bold border flex items-center gap-3 ${
                          error ? "bg-red-50 text-red-600 border-red-100" : "bg-green-50 text-green-600 border-green-100"
                        }`}
                      >
                        {error ? <FaShieldAlt /> : <FaCheckCircle />}
                        {error || message}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    disabled={loading}
                    className="w-full mt-8 lg:mt-10 bg-[#4b2e1a] text-white py-5 rounded-2xl font-bold shadow-xl hover:bg-[#321e11] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {loading ? <Loader /> : (
                      <>
                        <span className="text-xs uppercase tracking-widest">Login</span>
                        <FaArrowLeft className="rotate-180 text-[10px] opacity-40" />
                      </>
                    )}
                  </button>

                  <div className="mt-8 lg:mt-10 pt-6 border-t border-gray-100 flex justify-center">
                    {mode === "login" ? (
                      <button
                        type="button"
                        onClick={() => setMode("forgot")}
                        className="text-[11px] font-black text-[#a68d71] uppercase tracking-widest hover:text-[#4b2e1a] transition-colors"
                      >
                        Lost Credentials?
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setMode("login"); dispatch(clearMessage()); }}
                        className="flex items-center gap-2 text-[11px] font-black text-gray-400 uppercase tracking-widest hover:text-[#4b2e1a] transition-colors"
                      >
                        <FaArrowLeft size={10} />
                        Abort Session
                      </button>
                    )}
                  </div>
                </form>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      
      {/* 3. STICKY FOOTER */}
      <div className="absolute bottom-6 w-full text-center pointer-events-none px-6">
        <span className="text-[9px] font-bold tracking-[0.4em] text-[#4b2e1a] opacity-20 uppercase">
          Rafia World Dashboard &copy; 2026 • Encrypted Management System
        </span>
      </div>
    </div>
  );
}