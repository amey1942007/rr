import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

export type ApplicantProfile = {
  entry_number: string;
  full_name: string;
  mobile: string;
  hostel: string;
  birth_date: string;
  experience?: string;
  societies: string;
  project_idea?: string;
  weekly_hours: number;
};

type ChallengeId = 'kinematics' | 'drone' | 'launcher' | 'cad' | 'pdb' | 'filters';
const profiles = 'recruitment_2027_applicants';
const submissions = 'recruitment_2027_submissions';
const bucket = 'recruitment-2027';
const maxBytes = 50 * 1024 * 1024;
const videoTypes = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' } as const;
let client: SupabaseClient | undefined;

export function getSupabase() {
  if (process.env.NEXT_PUBLIC_RECRUITMENT_OPEN !== 'true') return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { storageKey: 'robotics-recruitment-2027-auth' } });
  return client;
}

function requireClient() {
  const configured = getSupabase();
  if (!configured) throw new Error('Applicant accounts are unavailable. You can still explore the demo.');
  return configured;
}

export async function getProfile(user: User): Promise<ApplicantProfile | null> {
  const { data, error } = await requireClient().from(profiles)
    .select('entry_number,full_name,mobile,hostel,birth_date,experience,societies,project_idea,weekly_hours')
    .eq('user_id', user.id).maybeSingle();
  if (error) throw new Error('Could not open your application profile. Try again.');
  return data;
}

export async function saveProfile(user: User, profile: ApplicantProfile) {
  const { error } = await requireClient().from(profiles).insert({
    user_id: user.id,
    entry_number: profile.entry_number.trim().toUpperCase(),
    full_name: profile.full_name.trim(),
    mobile: profile.mobile.trim(),
    hostel: profile.hostel.trim(),
    birth_date: profile.birth_date,
    experience: profile.experience?.trim() ?? '',
    societies: profile.societies.trim(),
    project_idea: profile.project_idea?.trim() ?? '',
    weekly_hours: profile.weekly_hours,
  });
  if (error?.code === '23505' && await getProfile(user)) return;
  if (error?.code === '23505') throw new Error('This entry number could not be registered. Contact the recruitment team.');
  if (error) throw new Error('Could not save your profile. Check the information you entered and try again.');
}

function attachment(challenge: ChallengeId, field: string, file: File) {
  const suffix = file.name.split('.').pop()?.toLowerCase();
  if (!file.size || file.size > maxBytes) throw new Error(`${file.name} must be between 1 byte and 50 MiB.`);
  if (challenge === 'launcher' && field === 'solution' && suffix === 'pdf') return ['solution.pdf', 'application/pdf'];
  if (challenge === 'cad' && field === 'parts' && suffix === 'zip') return ['parts.zip', 'application/zip'];
  if (challenge === 'cad' && field === 'assembly' && suffix === 'f3z') return ['assembly.f3z', 'application/octet-stream'];
  if (challenge === 'pdb' && field === 'video' && (suffix === 'mp4' || suffix === 'webm' || suffix === 'mov')) {
    return [`video.${suffix}`, videoTypes[suffix]];
  }
  throw new Error(`Unsupported attachment type for ${field}.`);
}

export async function uploadSubmission(
  user: User, challenge: ChallengeId, payload: Record<string, unknown>, files: Record<string, File> = {},
) {
  const supabase = requireClient();
  const id = crypto.randomUUID();
  const paths: Record<string, string> = {};
  const uploads = Object.entries(files).map(([field, file]) => ({ field, file, format: attachment(challenge, field, file) }));

  try {
    for (const { field, file, format: [name, contentType] } of uploads) {
      const path = `${user.id}/${challenge}/${id}/${name}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType, upsert: false });
      if (error) throw new Error(`Could not upload ${file.name}. Try again.`);
      paths[field] = path;
    }
    const { error } = await supabase.from(submissions).insert({ id, user_id: user.id, challenge, payload, files: paths });
    if (error) throw new Error('Could not save your submission. Try again.');
  } catch (error) {
    const uploaded = Object.values(paths);
    if (uploaded.length) await supabase.storage.from(bucket).remove(uploaded);
    throw error;
  }
}
