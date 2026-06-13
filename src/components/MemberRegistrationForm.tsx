'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const ROLES = ['Member', 'Volunteer', 'Imam', 'Trustee', 'Treasurer', 'Secretary', 'Youth Worker', 'Teacher']
const SKILLS = ['Driving', 'IT / Tech', 'First Aid', 'Teaching / Tutoring', 'Fundraising', 'Events', 'Construction / Maintenance', 'Arabic / Quran', 'Cooking', 'Media / Design']

export default function MemberRegistrationForm({ mosqueId, mosqueName }: { mosqueId: string; mosqueName: string }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('Prefer not to say')
  const [role, setRole] = useState('Member')
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  function toggleSkill(skill: string) {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error: insertError } = await supabase.from('members').insert({
      mosque_id: mosqueId,
      full_name: fullName,
      email: email || null,
      phone: phone || null,
      gender,
      role,
      skills: selectedSkills.length > 0 ? selectedSkills : null,
      notes: notes || null,
    })

    if (insertError) {
      setError(insertError.message)
    } else {
      setSuccess(true)
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
        <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Welcome!</h2>
        <p className="text-gray-500 text-sm">
          You&apos;ve been registered as a member of <strong>{mosqueName}</strong>. JazakAllah Khair.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Full name <span className="text-red-400">*</span>
        </label>
        <input
          type="text" value={fullName} onChange={e => setFullName(e.target.value)}
          placeholder="Your full name" required
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email</label>
          <input
            type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Phone</label>
          <input
            type="tel" value={phone} onChange={e => setPhone(e.target.value)}
            placeholder="+44 7700 000000"
            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Gender</label>
        <div className="flex gap-2 flex-wrap">
          {['Brother', 'Sister', 'Prefer not to say'].map(g => (
            <button key={g} type="button" onClick={() => setGender(g)}
              className={`text-xs px-3 py-2 rounded-lg font-medium border transition-all ${
                gender === g ? 'bg-slate-900 text-white border-slate-900' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >{g}</button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Role at mosque</label>
        <div className="flex gap-2 flex-wrap">
          {ROLES.map(r => (
            <button key={r} type="button" onClick={() => setRole(r)}
              className={`text-xs px-3 py-2 rounded-lg font-medium border transition-all ${
                role === r ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >{r}</button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Skills & interests <span className="text-gray-400 font-normal normal-case">(select all that apply)</span>
        </label>
        <div className="flex gap-2 flex-wrap">
          {SKILLS.map(s => (
            <button key={s} type="button" onClick={() => toggleSkill(s)}
              className={`text-xs px-3 py-2 rounded-lg font-medium border transition-all ${
                selectedSkills.includes(s) ? 'bg-sky-600 text-white border-sky-600' : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >{s}</button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Anything else <span className="text-gray-400 font-normal normal-case">(optional)</span>
        </label>
        <textarea
          value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="Any other information you'd like to share..."
          rows={2}
          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
        />
      </div>

      {error && <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-100">{error}</div>}

      <button type="submit" disabled={loading}
        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition text-sm">
        {loading ? 'Registering…' : 'Register as member'}
      </button>
    </form>
  )
}
