import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Phone, MessageCircle, Send, ShieldAlert, CheckCircle2, User, HelpCircle } from 'lucide-react';

interface ContactSectionProps {
  currentLang: 'sw' | 'en';
}

export default function ContactSection({ currentLang }: ContactSectionProps) {
  const [formState, setFormState] = React.useState({
    name: '',
    phone: '',
    service: 'HESLB',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!formState.name || !formState.phone || !formState.message) {
      setErrorMessage(currentLang === 'sw' ? 'Tafadhali jaza nafasi zote!' : 'Please fill in all fields!');
      return;
    }
    
    // Simulate successful form submission
    setIsSubmitted(true);
    setErrorMessage(null);
    
    // After 8 seconds, let them send another query if they want
    setTimeout(() => {
      setFormState({ name: '', phone: '', service: 'HESLB', message: '' });
    }, 10000);
  };

  return (
    <div className="bg-white rounded-3xl border border-orange-100 p-6 sm:p-8 shadow-xs" id="contact-section-wrapper">
      
      {/* Contact Header */}
      <div className="max-w-2xl text-left mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-650 bg-orange-100/50 px-3 py-1 rounded-full font-mono">
          {currentLang === 'sw' ? 'Wasiliana Nasi' : 'Direct Assistance'}
        </span>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-850 tracking-tight mt-2.5">
          {currentLang === 'sw' ? 'Una Swali Lingine? Nicheki Moja kwa Moja' : 'Got Special Problems? Ask Directly'}
        </h2>
        <p className="text-sm text-slate-500 mt-2 font-sans">
          {currentLang === 'sw' 
            ? 'Usisite kuasiliana na Kaka yako Raphael. Jaza fomu hii au piga simu hapo chini na nitafanya kila niwezacho kukuelekeza bila chaji yoyote!'
            : "Do not stress alone with procedures. Submit the quick form or ring your big brother's support line directly below."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Contact Form Card */}
        <div className="lg:col-span-7 bg-slate-50/50 border border-slate-100/80 rounded-2.5xl p-6 relative overflow-hidden">
          
          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.form
                key="contact-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {/* Error message */}
                {errorMessage && (
                  <div className="p-3 bg-red-55 border border-red-200 text-red-700 rounded-xl text-xs font-semibold text-center">
                    ⚠️ {errorMessage}
                  </div>
                )}

                {/* Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-650 uppercase tracking-wide mb-1.5 font-mono">
                    {currentLang === 'sw' ? 'Majina yako Kamili' : 'Your Full Name(s)'} *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder={currentLang === 'sw' ? 'Mfano: Samuel John Mwakalindile' : 'Enter your legal names'}
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full pl-9 pr-4 py-2.5 bg-white text-slate-850 text-sm rounded-xl border border-slate-250 outline-hidden focus:ring-2 focus:ring-orange-400/55 focus:border-orange-500 transition-all font-sans"
                    />
                  </div>
                </div>

                {/* Grid phone and service interest */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-bold text-slate-650 uppercase tracking-wide mb-1.5 font-mono">
                      {currentLang === 'sw' ? 'Namba yako ya Simu' : 'Your Phone Number'} *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="tel"
                        required
                        placeholder="0787 547 236"
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                        className="w-full pl-9 pr-4 py-2.5 bg-white text-slate-850 text-sm rounded-xl border border-slate-250 outline-hidden focus:ring-2 focus:ring-orange-400/55 focus:border-orange-500 transition-all font-sans"
                      />
                    </div>
                  </div>

                  {/* Service interest */}
                  <div>
                    <label className="block text-xs font-bold text-slate-650 uppercase tracking-wide mb-1.5 font-mono">
                      {currentLang === 'sw' ? 'Huduma Unayoripoti' : 'Service Group'}
                    </label>
                    <select
                      value={formState.service}
                      onChange={(e) => setFormState({ ...formState, service: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white text-slate-850 text-sm rounded-xl border border-slate-250 outline-hidden focus:ring-2 focus:ring-orange-400/55 focus:border-orange-500 transition-all font-sans cursor-pointer"
                    >
                      <option value="HESLB">HESLB Loan</option>
                      <option value="NIDA">NIDA ID</option>
                      <option value="RITA">RITA Birth Cert</option>
                      <option value="TCU">University TCU/TAMISEMI</option>
                      <option value="JOBS">Job Applications</option>
                      <option value="OTHER">{currentLang === 'sw' ? 'Mengineyo (Other)' : 'Other issues'}</option>
                    </select>
                  </div>

                </div>

                {/* Message input */}
                <div>
                  <label className="block text-xs font-bold text-slate-650 uppercase tracking-wide mb-1.5 font-mono">
                    {currentLang === 'sw' ? 'Ujumbe / Shida Yako kwa Kina' : 'Core Issue Details'} *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder={currentLang === 'sw' 
                      ? 'Eleza kwa undani swali lako, mfano: cheti changu hakipiti e-rita tangu Jumatatu...' 
                      : 'Describe your query or error messages in detail...'}
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    className="w-full p-3.5 bg-white text-slate-855 text-sm rounded-xl border border-slate-255 outline-hidden focus:ring-2 focus:ring-orange-400/55 focus:border-orange-500 transition-all font-sans resize-y"
                  />
                </div>

                {/* Submit button */}
                <div>
                  <button
                    type="submit"
                    id="submit-query-btn"
                    className="w-full inline-flex items-center justify-center space-x-2 py-3 bg-orange-500 hover:bg-orange-650 active:bg-orange-700 text-white font-bold rounded-xl text-sm shadow-md transition-colors cursor-pointer"
                  >
                    <span>{currentLang === 'sw' ? 'Tuma Ombi la Msaada' : 'Send Free Inquiry'}</span>
                    <Send className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-[10px] text-slate-450 italic font-mono text-center mt-2 leading-relaxed">
                  🔐 {currentLang === 'sw' 
                    ? '*Tunajali privacy yako. Taarifa zako hazisambazwi kwa yeyote wala kuuzwa.'
                    : '*Strict compliance. Your submission details are secure and processed with confidentiality.'}
                </p>

              </motion.form>
            ) : (
              <motion.div
                key="success-banner"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-16 px-4 space-y-4 font-sans"
              >
                <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600 border border-emerald-200">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                
                <h3 className="text-lg sm:text-xl font-bold text-slate-850">
                  {currentLang === 'sw' ? '✓ Ombi Lako Limetumwa!' : '✓ Verification Ticket Sent!'}
                </h3>
                
                <p className="text-sm text-slate-650 max-w-md mx-auto leading-relaxed">
                  {currentLang === 'sw' 
                    ? `Asante sana ndugu yangu ${formState.name}! Kaka Raphael amepokea taarifa yako kuhusu ${formState.service} na atakupigia kwa namba yako ya simu (${formState.phone}) au kukutumia ujumbe ndani ya masaa 2 kwa msaada zaidi.`
                    : `Thank you so much ${formState.name}! Brother Raphael has received your inquiry regarding ${formState.service} and will touch base via call/text at ${formState.phone} within 2 hours.`}
                </p>

                <div className="pt-4 border-t border-slate-100 max-w-xs mx-auto">
                  <button
                    onClick={() => setIsSubmitted(false)}
                    id="reset-form-btn"
                    className="text-xs font-bold text-orange-650 hover:text-orange-750 underline"
                  >
                    {currentLang === 'sw' ? 'Tuma ujumbe mwingine' : 'Send another inquiry'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Right Side: Direct Fast Contact Details & Phone Cards */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          
          {/* Quick Info details */}
          <div className="p-6 bg-gradient-to-tr from-slate-900 to-slate-800 text-white rounded-2.5xl space-y-4 border border-slate-800 shadow-md">
            
            <h3 className="text-base font-bold font-sans text-orange-350">
              {currentLang === 'sw' ? 'Wasiliana kwa Simu (24/7 Hotline)' : 'Fast 24/7 Telephone Hotline'}
            </h3>
            
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              {currentLang === 'sw' 
                ? 'Kama mambo ni ya dharura sana na unataka majibu hapo hapo kabla ya muda wa maombi kupita, pigia namba hii ya kaka yako Raphael moja kwa moja.'
                : 'For urgent matters requiring direct verification assistance, ring Brother Raphael at the phone hotline listed below.'}
            </p>

            {/* DIRECT FOOTER PHONE SHOWN AS PROMINENT BUTTON */}
            <div className="p-4 bg-slate-800 rounded-xl border border-slate-700/80 flex items-center justify-between gap-3 shadow-xs">
              <div>
                <span className="text-[10px] text-slate-400 font-mono tracking-wide uppercase block">Hotline Number</span>
                <a 
                  href="tel:+255787547236" 
                  id="direct-phone-call-action" 
                  className="text-base sm:text-lg font-bold font-mono text-white hover:text-orange-400 hover:underline"
                >
                  +255 787 547 236
                </a>
              </div>

              <a
                href="tel:+255787547236"
                className="p-3 bg-orange-600 hover:bg-orange-500 rounded-xl text-white transition-colors cursor-pointer"
                title="Tap to call"
              >
                <Phone className="h-4.5 w-4.5" />
              </a>
            </div>

            {/* Help desk standard operating time badge */}
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-450 animate-pulse" />
              <span>{currentLang === 'sw' ? 'Wazi: Siku zote (Jumatatu - Jumapili)' : 'Open: Every day (Monday - Sunday)'}</span>
            </div>

          </div>

          {/* WhatsApp Direct card */}
          <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2.5xl space-y-3.5">
            <h3 className="text-base font-bold font-sans text-emerald-800 flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-emerald-600" />
              <span>WhatsApp Chat Support</span>
            </h3>

            <p className="text-xs text-slate-650 leading-relaxed font-sans">
              {currentLang === 'sw' 
                ? 'Mazungumzo ya WhatsApp ndio njia ya haraka zaidi ambapo unaweza pia kutumia picha za screenshot za makosa (errors) unazokutana nazo kwenye mifumo.'
                : 'Instant WhatsApp chat is best to share screenshots or images of system error logs.'}
            </p>

            <a
              href="https://wa.me/255787547236?text=Habari%20Kaka%20Raphael,%2520nikutane%2520na%2520makosa%2520kwenye%2520HESLB"
              target="_blank"
              rel="referrer"
              id="whatsapp-chat-support-direct-btn"
              className="w-full inline-flex items-center justify-center space-x-2 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <span>{currentLang === 'sw' ? 'Tuma Screenshot WhatsApp' : 'Chat on WhatsApp Now'}</span>
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>

          {/* Privacy Security Note */}
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-start space-x-3 text-xs text-slate-500 font-sans leading-relaxed">
            <ShieldAlert className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-700 block">
                {currentLang === 'sw' ? 'Angalizo la Ulinzi (Security Warning)' : 'Beware of Imposters / Scammers'}
              </span>
              <p>
                {currentLang === 'sw' 
                  ? 'Kamwe usimpe mtu yeyote asiyejulikana passwords zako za kulogin chuo au bodi ya mikopo, wala usitume ada ya maombi kwa namba ya mtu binafsi isipokuwa Control number ya GePG pekee.'
                  : 'Never disclose passwords onto untrusted individuals. Send all official fees via generated GePG code invoices only.'}
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
