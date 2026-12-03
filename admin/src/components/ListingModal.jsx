import { useRef, useState } from 'react';
import { LuCheck, LuLoaderCircle, LuStar, LuX } from 'react-icons/lu';
import {
  AVATAR_PRESETS,
  CATEGORIES,
  EVENT_CATEGORIES,
  JOB_CATEGORIES,
  MODE_OPTIONS,
  QUICK_TAGS,
  STATUS_OPTIONS,
  buildListingPayload,
  getAvatarClass,
} from '../data/adminData';
import { extractErrorInfo } from '../services/api';

const inputCls =
  'w-full rounded-xl bg-[#FAFBFD] border border-[#E4E6F0] px-3 py-2 text-[13px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#5B4DF5] focus:ring-2 focus:ring-[#5B4DF5]/10';
const labelCls = 'block text-[11.5px] font-semibold text-[#52525B] mb-1';

const ListingModal = ({ initialData, isEditing, loadingDetails = false, onClose, onSave }) => {
  const [resource, setResource] = useState(
    () => initialData.resource || (initialData.listingType === 'hackathon' ? 'hackathons' : 'opportunities')
  );
  const [form, setForm] = useState(() => ({
    ...initialData,
    tags: Array.isArray(initialData.tags) ? [...initialData.tags] : [],
    applyUrl: initialData.applyUrl || '',
    displayLocationCustom: Boolean(initialData.displayLocation),
  }));
  const [newTag, setNewTag] = useState('');
  const [errorState, setErrorState] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const errorBoxRef = useRef(null);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleResourceChange = (nextResource) => {
    setResource(nextResource);
    setForm((prev) => {
      const next = {
        ...prev,
        resource: nextResource,
        listingType: nextResource === 'hackathons' ? 'hackathon' : 'opportunity',
      };
      if (nextResource === 'hackathons' && !EVENT_CATEGORIES.includes(prev.category)) {
        next.category = 'Hackathon';
        if (!prev.teamSizeOrRoleType || prev.teamSizeOrRoleType === 'Individual role') {
          next.teamSizeOrRoleType = '2 to 4 people';
        }
      } else if (nextResource === 'opportunities' && !JOB_CATEGORIES.includes(prev.category)) {
        next.category = 'Job';
        if (!prev.teamSizeOrRoleType || prev.teamSizeOrRoleType === '2 to 4 people') {
          next.teamSizeOrRoleType = 'Individual role';
        }
      }
      return next;
    });
  };

  const toggleTag = (tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const addCustomTag = () => {
    const trimmed = newTag.trim();
    if (!trimmed) return;
    if (!form.tags.includes(trimmed)) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
    }
    setNewTag('');
  };

  const validateClient = () => {
    const details = [];
    const title = String(form.title || '').trim();
    const organization = String(form.organization || '').trim();
    const cityOrRegion = String(form.cityOrRegion || '').trim();
    const reward = String(form.reward || '').trim();
    const teamSizeOrRoleType = String(form.teamSizeOrRoleType || '').trim();
    const category = String(form.category || '').trim();
    const daysLeft = Number(form.daysLeft);
    const matchScore = Number(form.matchScore);
    const whyItFits = String(form.whyItFits || '').trim();
    const initials = String(form.initials || '').trim();

    if (title.length < 3 || title.length > 140) {
      details.push('Title must be between 3 and 140 characters.');
    }
    if (organization.length < 2 || organization.length > 100) {
      details.push('Organization must be between 2 and 100 characters.');
    }
    if (initials.length > 4) {
      details.push('Initials cannot exceed 4 characters.');
    }
    if (resource === 'opportunities' && !category) {
      details.push('Category is required for opportunities.');
    }
    if (!cityOrRegion) {
      details.push('City / Region is required.');
    }
    if (!MODE_OPTIONS.includes(form.mode)) {
      details.push('Mode must be Remote, In person, or Hybrid.');
    }
    if (!Number.isFinite(daysLeft) || daysLeft < 0 || daysLeft > 3650) {
      details.push('Days Left must be a number between 0 and 3650.');
    }
    if (!Number.isFinite(matchScore) || matchScore < 0 || matchScore > 100) {
      details.push('Match Score must be a number between 0 and 100.');
    }
    if (!reward) {
      details.push('Reward / Salary / Prize Pool is required.');
    }
    if (!teamSizeOrRoleType) {
      details.push('Team Size / Role Type is required.');
    }
    if (whyItFits.length > 500) {
      details.push('Why It Fits cannot exceed 500 characters.');
    }

    return details;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientDetails = validateClient();
    if (clientDetails.length > 0) {
      setErrorState({
        message: 'Please fix the highlighted validation issues.',
        details: clientDetails,
      });
      errorBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    setErrorState(null);
    setSubmitting(true);
    try {
      const payload = buildListingPayload(form, resource);
      await onSave({
        id: form.id || form._id,
        resource,
        payload,
        isEditing,
      });
    } catch (err) {
      setErrorState(extractErrorInfo(err, 'Failed to save listing.'));
      errorBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      setSubmitting(false);
    }
  };

  const categoryChoices =
    resource === 'hackathons'
      ? EVENT_CATEGORIES
      : resource === 'opportunities'
        ? JOB_CATEGORIES
        : CATEGORIES;

  const autoLocationPreview =
    form.cityOrRegion?.trim() && form.mode
      ? form.mode === 'Remote'
        ? `${form.mode} · ${form.cityOrRegion.trim()}`
        : `${form.cityOrRegion.trim()} · ${form.mode}`
      : 'Remote · Pakistan';

  const currentAvatarClass = getAvatarClass(form.avatarColor);
  const displayInitials =
    form.initials?.trim().toUpperCase().slice(0, 4) ||
    form.organization
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') ||
    'NZ';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14141F]/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[24px] bg-white border border-[#E7E9F2] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-[#F1F2F7] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-bold text-[#14141F]">
                {isEditing ? 'Edit Listing Details' : 'Create New Listing'}
              </h2>
              {loadingDetails && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5B4DF5]">
                  <LuLoaderCircle size={12} className="animate-spin" />
                  Syncing...
                </span>
              )}
            </div>
            <p className="text-[12px] text-[#6B7280]">
              Configure every field and feature status for opportunities or hackathons.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateField('isFeatured', !form.isFeatured)}
              className={`h-8.5 px-3.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                form.isFeatured
                  ? 'bg-[#FEF3C7] border-[#F59E0B]/50 text-[#B45309]'
                  : 'bg-[#FAFBFD] border-[#E4E6F0] text-[#52525B] hover:border-[#F59E0B]/40'
              }`}
            >
              <LuStar size={13} className={form.isFeatured ? 'fill-[#F59E0B] text-[#F59E0B]' : ''} />
              <span>{form.isFeatured ? 'Featured' : 'Mark Featured'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-full text-[#9CA3AF] hover:text-[#14141F] hover:bg-[#F6F7FB] cursor-pointer"
            >
              <LuX size={17} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorState && (
            <div
              ref={errorBoxRef}
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-[12.5px] text-[#DC2626]"
            >
              <p className="font-semibold">{errorState.message}</p>
              {errorState.details?.length > 0 && (
                <ul className="mt-1.5 list-disc list-inside space-y-0.5 text-[12px] text-[#B91C1C]">
                  {errorState.details.map((detail, idx) => (
                    <li key={`${idx}-${detail}`}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {!isEditing && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAFBFD] border border-[#E7E9F2] p-3">
              <div>
                <p className="text-[12px] font-semibold text-[#14141F]">Listing Type</p>
                <p className="text-[11px] text-[#6B7280]">
                  Select whether to publish under Opportunities or Hackathons.
                </p>
              </div>
              <div className="inline-flex rounded-full bg-white border border-[#E4E6F0] p-1">
                <button
                  type="button"
                  onClick={() => handleResourceChange('opportunities')}
                  className={`px-3.5 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                    resource === 'opportunities'
                      ? 'bg-[#14141F] text-white'
                      : 'text-[#52525B] hover:text-[#14141F]'
                  }`}
                >
                  Opportunity
                </button>
                <button
                  type="button"
                  onClick={() => handleResourceChange('hackathons')}
                  className={`px-3.5 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                    resource === 'hackathons'
                      ? 'bg-[#5B4DF5] text-white'
                      : 'text-[#52525B] hover:text-[#14141F]'
                  }`}
                >
                  Hackathon
                </button>
              </div>
            </div>
          )}

          {/* Core Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className={labelCls}>Title * (3–140 chars)</label>
              <input
                type="text"
                maxLength={140}
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Build for Karachi: 48-Hour Civic Tech Hackathon"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Organization * (2–100 chars)</label>
              <input
                type="text"
                maxLength={100}
                value={form.organization}
                onChange={(e) => updateField('organization', e.target.value)}
                placeholder="e.g. Karachi Tech Collective"
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Initials (max 4)</label>
                <input
                  type="text"
                  maxLength={4}
                  value={form.initials}
                  onChange={(e) => updateField('initials', e.target.value.toUpperCase())}
                  placeholder="Auto"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => updateField('status', e.target.value)}
                  className={inputCls}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>
                Category {resource === 'opportunities' ? '*' : '(defaults to Hackathon)'}
              </label>
              <select
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className={inputCls}
              >
                {Array.from(new Set([...categoryChoices, form.category].filter(Boolean))).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Avatar Color</label>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    title={preset.label}
                    onClick={() => updateField('avatarColor', preset.key)}
                    className={`w-7 h-7 rounded-lg text-[10px] font-bold flex items-center justify-center border cursor-pointer ${
                      preset.value
                    } ${
                      form.avatarColor === preset.key
                        ? 'ring-2 ring-[#5B4DF5] ring-offset-1 border-transparent'
                        : 'border-black/5'
                    }`}
                  >
                    {displayInitials}
                  </button>
                ))}
                <span
                  className={`ml-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${currentAvatarClass}`}
                >
                  {form.avatarColor || 'indigo'}
                </span>
              </div>
            </div>
          </div>

          {/* Location, Deadline & Rewards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-[#F1F2F7]">
            <div>
              <label className={labelCls}>City / Region *</label>
              <input
                type="text"
                value={form.cityOrRegion}
                onChange={(e) => updateField('cityOrRegion', e.target.value)}
                placeholder="Karachi, Pakistan"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Mode *</label>
              <select
                value={form.mode}
                onChange={(e) => updateField('mode', e.target.value)}
                className={inputCls}
              >
                {MODE_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Display Location (optional)</label>
              <input
                type="text"
                value={form.displayLocation}
                onChange={(e) => updateField('displayLocation', e.target.value)}
                placeholder={autoLocationPreview}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Deadline Label (optional)</label>
              <input
                type="text"
                value={form.deadlineLabel}
                onChange={(e) => updateField('deadlineLabel', e.target.value)}
                placeholder="Closes Dec 28 · 25 days left"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Days Left (0–3650)</label>
              <input
                type="number"
                min={0}
                max={3650}
                value={form.daysLeft}
                onChange={(e) => updateField('daysLeft', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Match Score (0–100%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.matchScore}
                onChange={(e) => updateField('matchScore', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Reward / Salary / Prize Pool *</label>
              <input
                type="text"
                value={form.reward}
                onChange={(e) => updateField('reward', e.target.value)}
                placeholder="PKR 60k / month stipend or PKR 500k prize pool"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Team Size / Role Type *</label>
              <input
                type="text"
                value={form.teamSizeOrRoleType}
                onChange={(e) => updateField('teamSizeOrRoleType', e.target.value)}
                placeholder="Individual role or 2 to 4 people"
                className={inputCls}
              />
            </div>
          </div>

          {/* Why It Fits & Apply URL */}
          <div className="space-y-3.5 pt-2 border-t border-[#F1F2F7]">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11.5px] font-semibold text-[#52525B]">
                  Why It Fits (optional, max 500 chars)
                </label>
                <span className="text-[11px] text-[#9CA3AF]">
                  {(form.whyItFits || '').length}/500
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={500}
                value={form.whyItFits}
                onChange={(e) => updateField('whyItFits', e.target.value)}
                placeholder="Explain why this opportunity or hackathon is a great fit..."
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Apply URL (optional)</label>
              <input
                type="url"
                value={form.applyUrl}
                onChange={(e) => updateField('applyUrl', e.target.value)}
                placeholder="https://example.com/apply"
                className={inputCls}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="pt-2 border-t border-[#F1F2F7]">
            <label className={labelCls}>Tags &amp; Quick Filters</label>
            <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
              {Array.from(new Set([...QUICK_TAGS, ...form.tags])).map((tag) => {
                const active = form.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EEF0FF] border-[#5B4DF5]/40 text-[#5B4DF5]'
                        : 'bg-[#FAFBFD] border-[#E4E6F0] text-[#52525B] hover:border-[#C7CAD8]'
                    }`}
                  >
                    {active && <LuCheck size={11} />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder="Add custom tag..."
                className={inputCls}
              />
              <button
                type="button"
                onClick={addCustomTag}
                className="h-[36px] px-4 rounded-xl bg-[#F6F7FB] hover:bg-[#ECEEF5] text-[12px] font-semibold text-[#14141F] shrink-0 cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#F1F2F7] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 px-5 rounded-full border border-[#E5E7F0] text-[13px] font-medium text-[#52525B] hover:bg-[#F6F7FB] disabled:opacity-60 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 px-6 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[13px] font-medium inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {submitting && <LuLoaderCircle size={14} className="animate-spin" />}
              <span>{isEditing ? 'Save changes' : 'Publish listing'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ListingModal;
