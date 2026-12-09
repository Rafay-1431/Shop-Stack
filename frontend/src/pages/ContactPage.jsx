import { useState } from 'react';
import { useSubmitContactMutation } from '../features/api/apiSlice';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [submitContact, { isLoading, error }] = useSubmitContactMutation();

  const errorText =
    error?.data?.error ||
    (typeof error?.error === 'string' ? error.error : null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');

    try {
      const res = await submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      }).unwrap();

      setSuccessMsg(
        res?.message
          ? `${res.message}${res.ticketId ? ` (Ref: ${res.ticketId})` : ''}`
          : 'Message sent successfully!'
      );
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      // Error displayed via errorText
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900">Contact Us</h1>
        <p className="mt-1 text-sm text-slate-500">
          Have a question about an order or product? Send us a message.
        </p>

        {successMsg && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {successMsg}
          </div>
        )}

        {errorText && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorText}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              placeholder="Zain Ahmed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="zain@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Subject
            </label>
            <input
              type="text"
              placeholder="Order inquiry / Product question"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Message
            </label>
            <textarea
              rows={4}
              placeholder="Write at least 10 characters..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              minLength={10}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition"
          >
            {isLoading ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}