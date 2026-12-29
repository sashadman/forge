'use client'

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Building2, ExternalLink, Save } from 'lucide-react'
import StateSelect from '@/components/forms/StateSelect'
import { createClient } from '@/lib/supabase/client'

type Employer = {
  id: string
  name: string
  slug: string
  description: string
  industry: string | null
  location: string
  state: string
  website_url: string | null
  contact_email: string | null
  linkedin_url: string | null
  instagram_url: string | null
  facebook_url: string | null
  x_url: string | null
  youtube_url: string | null
  tiktok_url: string | null
  other_social_url: string | null
  is_verified: boolean
  is_active: boolean
}

type EmployerProfileEditFormProps = {
  employer: Employer
}

function cleanUrl(value: string) {
  const trimmed = value.trim()

  if (!trimmed) return null

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }

  return `https://${trimmed}`
}

export default function EmployerProfileEditForm({
  employer,
}: EmployerProfileEditFormProps) {
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState(employer.name)
  const [description, setDescription] = useState(employer.description)
  const [industry, setIndustry] = useState(employer.industry || '')
  const [location, setLocation] = useState(employer.location)
  const [state, setState] = useState(employer.state)
  const [websiteUrl, setWebsiteUrl] = useState(employer.website_url || '')
  const [contactEmail, setContactEmail] = useState(employer.contact_email || '')

  const [linkedinUrl, setLinkedinUrl] = useState(employer.linkedin_url || '')
  const [instagramUrl, setInstagramUrl] = useState(employer.instagram_url || '')
  const [facebookUrl, setFacebookUrl] = useState(employer.facebook_url || '')
  const [xUrl, setXUrl] = useState(employer.x_url || '')
  const [youtubeUrl, setYoutubeUrl] = useState(employer.youtube_url || '')
  const [tiktokUrl, setTiktokUrl] = useState(employer.tiktok_url || '')
  const [otherSocialUrl, setOtherSocialUrl] = useState(
    employer.other_social_url || ''
  )

  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setSaving(true)
    setSuccess('')
    setError('')

    const { error } = await supabase
      .from('employers')
      .update({
        name,
        description,
        industry: industry.trim() || null,
        location,
        state,
        website_url: cleanUrl(websiteUrl),
        contact_email: contactEmail.trim() || null,
        linkedin_url: cleanUrl(linkedinUrl),
        instagram_url: cleanUrl(instagramUrl),
        facebook_url: cleanUrl(facebookUrl),
        x_url: cleanUrl(xUrl),
        youtube_url: cleanUrl(youtubeUrl),
        tiktok_url: cleanUrl(tiktokUrl),
        other_social_url: cleanUrl(otherSocialUrl),
      })
      .eq('id', employer.id)

    if (error) {
      console.error(error)
      setError('Could not update employer profile. Please try again.')
      setSaving(false)
      return
    }

    setSuccess('Employer profile updated successfully.')
    setSaving(false)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="content-panel">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ara-orange-muted text-ara-primary">
            <Building2 className="h-7 w-7" />
          </div>

          <div>
            <p className="eyebrow">Edit company profile</p>

            <h2 className="section-title mt-3">{employer.name}</h2>

            <p className="muted-text mt-3 max-w-3xl">
              Update the public profile shown to career seekers. Your slug stays
              the same for now to avoid breaking links.
            </p>
          </div>
        </div>

        <Link
          href={`/employers/${employer.slug}`}
          className="btn-outline shrink-0"
        >
          View public profile
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <label className="label">Employer or company name</label>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            className="input-field"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="label">Description</label>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            rows={5}
            className="input-field"
          />
        </div>

        <div>
          <label className="label">Industry</label>
          <input
            type="text"
            value={industry}
            onChange={(event) => setIndustry(event.target.value)}
            className="input-field"
            placeholder="Electrical, HVAC, plumbing, construction..."
          />
        </div>

        <div>
          <label className="label">Contact email</label>
          <input
            type="email"
            value={contactEmail}
            onChange={(event) => setContactEmail(event.target.value)}
            className="input-field"
            placeholder="contact@example.com"
          />
        </div>

        <div>
          <label className="label">City</label>
          <input
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            required
            className="input-field"
          />
        </div>

        <StateSelect
          value={state}
          onChange={setState}
          required
          helperText="ZIP autofill will be added through the internal ZIP data layer next."
        />

        <div className="lg:col-span-2">
          <label className="label">Website</label>
          <input
            type="text"
            value={websiteUrl}
            onChange={(event) => setWebsiteUrl(event.target.value)}
            className="input-field"
            placeholder="https://company.com"
          />
        </div>
      </div>

      <div className="mt-10 border-t border-slate-200 pt-8">
        <div className="flex items-center gap-3">
          <ExternalLink className="h-5 w-5 text-ara-blue" />
          <h3 className="text-2xl font-bold tracking-tight text-slate-950">
            Social links
          </h3>
        </div>

        <p className="muted-text mt-3">
          Add only the social profiles your organization actively uses.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <SocialInput label="LinkedIn" value={linkedinUrl} onChange={setLinkedinUrl} />
          <SocialInput label="Instagram" value={instagramUrl} onChange={setInstagramUrl} />
          <SocialInput label="Facebook" value={facebookUrl} onChange={setFacebookUrl} />
          <SocialInput label="X / Twitter" value={xUrl} onChange={setXUrl} />
          <SocialInput label="YouTube" value={youtubeUrl} onChange={setYoutubeUrl} />
          <SocialInput label="TikTok" value={tiktokUrl} onChange={setTiktokUrl} />

          <div className="lg:col-span-2">
            <SocialInput
              label="Other social link"
              value={otherSocialUrl}
              onChange={setOtherSocialUrl}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-8 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-ara-primary">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-ara-primary">
          {success}
        </div>
      )}

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-slate-500">
          Changes update your public employer profile.
        </p>

        <button type="submit" disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Saving changes...' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

function SocialInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="input-field"
      />
    </div>
  )
}