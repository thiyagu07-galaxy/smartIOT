import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-extrabold mb-4">Contact Our Team</h1>
        <p className="text-slate-500 dark:text-dark-400 max-w-xl mx-auto">
          Have queries about the Java backend scheduler or frontend integration? Reach out for support.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Info panel */}
        <div className="lg:col-span-1 space-y-8 bg-slate-100 dark:bg-dark-900/60 p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <h3 className="font-bold text-xl mb-4">Contact Info</h3>
          
          <div className="flex gap-4">
            <Mail className="text-green-500 flex-shrink-0" />
            <div>
              <h5 className="font-semibold text-sm">Email Address</h5>
              <p className="text-sm text-slate-500 dark:text-dark-400">support@energypulse.io</p>
            </div>
          </div>

          <div className="flex gap-4">
            <Phone className="text-green-500 flex-shrink-0" />
            <div>
              <h5 className="font-semibold text-sm">Phone Line</h5>
              <p className="text-sm text-slate-500 dark:text-dark-400">+1 (555) 019-2834</p>
            </div>
          </div>

          <div className="flex gap-4">
            <MapPin className="text-green-500 flex-shrink-0" />
            <div>
              <h5 className="font-semibold text-sm">Research Lab</h5>
              <p className="text-sm text-slate-500 dark:text-dark-400">Silicon Innovation Centre, Room 402B, Science Park Road, Singapore 117576</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl border border-slate-200/50 dark:border-dark-800/50">
          <h3 className="font-bold text-xl mb-6">Send a Message</h3>
          
          {submitted ? (
            <div className="p-4 bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20 rounded-2xl text-center py-8">
              <h4 className="font-bold text-lg mb-2">Message Sent Successfully!</h4>
              <p className="text-sm">Thank you for reaching out. We will get back to you shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    placeholder="Enter name"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Subject</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm"
                  placeholder="How can we help?"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-dark-400 uppercase tracking-wider mb-2">Message Content</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900/50 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all text-sm resize-none"
                  placeholder="Describe your issue or feedback..."
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-2xl transition-all shadow-md shadow-green-500/10"
              >
                <Send size={16} />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;
