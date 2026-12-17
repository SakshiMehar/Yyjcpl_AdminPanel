/**
 * ⚠️ STATIC SAMPLE DATA – FOR UI PREVIEW ONLY.
 *
 * Used only while VITE_USE_SAMPLE_DATA=true. It mirrors the demo data of the
 * YYJCPL mobile admin app (src/modules/admin/data/sampleAdmin.ts) and is
 * expanded so pagination and filters can be previewed. Delete this folder once
 * every service is connected to the backend.
 */
import type {
  Branch,
  Broadcast,
  CityItem,
  Complaint,
  JobDetails,
  JobSeekerProfile,
  JobStatus,
  Payment,
  Placement,
  RecruiterDetails,
  StateItem,
  Subscription,
  SubscriptionPlan,
  VerificationRequest,
} from '@/types';
import { daysAgo, hoursAgo, seeded } from './helpers';

const rand = seeded(20261130);
const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;

const FIRST = ['Rohit', 'Priya', 'Neha', 'Sakshi', 'Rahul', 'Ananya', 'Arjun', 'Pooja', 'Vikas', 'Kavya', 'Manish', 'Sneha', 'Aditya', 'Isha', 'Karthik', 'Divya', 'Harsh', 'Meera', 'Nikhil', 'Ritu'];
const LAST = ['Sharma', 'Singh', 'Verma', 'Mehar', 'Kumar', 'Iyer', 'Nair', 'Desai', 'Gupta', 'Reddy', 'Patel', 'Joshi', 'Rao', 'Kapoor', 'Menon'];
const CITIES = ['Bangalore', 'Pune', 'Hyderabad', 'Delhi', 'Mumbai', 'Chennai', 'Noida', 'Gurugram', 'Kolkata', 'Ahmedabad'];
const HEADLINES: [string, string[]][] = [
  ['Frontend Developer', ['React', 'TypeScript', 'CSS']],
  ['UI/UX Designer', ['Figma', 'Adobe XD', 'Prototyping']],
  ['Backend Developer', ['Node.js', 'MongoDB', 'AWS']],
  ['Data Analyst', ['SQL', 'Python', 'Power BI']],
  ['Full Stack Developer', ['React', 'Node.js', 'PostgreSQL']],
  ['QA Engineer', ['Selenium', 'Jest', 'Postman']],
  ['Sales Executive', ['Communication', 'CRM', 'Negotiation']],
  ['HR Associate', ['Recruitment', 'Onboarding', 'Excel']],
  ['Android Developer', ['Kotlin', 'Jetpack Compose']],
  ['DevOps Engineer', ['Docker', 'Kubernetes', 'CI/CD']],
];

/* ───────────── Companies & recruiters ───────────── */
const COMPANIES = [
  { name: 'XYZ Technologies', industry: 'IT Services', size: '100 – 500', city: 'Bangalore', web: 'xyztech.in', gst: '29AABCX9012E1Z8' },
  { name: 'BrightSoft Solutions', industry: 'IT Services', size: '50 – 200', city: 'Mumbai', web: 'brightsoft.com', gst: '27AABCB1234C1Z5' },
  { name: 'NexGen Labs', industry: 'Software Products', size: '10 – 50', city: 'Chennai', web: 'nexgen.io', gst: '33AAFCN5678D1Z2' },
  { name: 'Infosoft Pvt Ltd', industry: 'Consulting', size: '500 – 1000', city: 'Pune', web: 'infosoft.co.in', gst: '27AACCI3456F1Z1' },
  { name: 'Quick Hire Pvt Ltd', industry: 'Staffing', size: '1 – 10', city: 'Delhi', web: '', gst: '' },
  { name: 'GreenLeaf Retail', industry: 'Retail', size: '1000+', city: 'Hyderabad', web: 'greenleaf.in', gst: '36AAGCG7788H1Z3' },
  { name: 'Pinnacle Finserv', industry: 'Financial Services', size: '200 – 500', city: 'Mumbai', web: 'pinnaclefin.com', gst: '27AAHCP4411K1Z9' },
  { name: 'MediCare Plus', industry: 'Healthcare', size: '500 – 1000', city: 'Noida', web: 'medicareplus.in', gst: '09AAJCM2290L1Z4' },
  { name: 'UrbanBuild Infra', industry: 'Construction', size: '200 – 500', city: 'Gurugram', web: 'urbanbuild.co', gst: '06AAKCU6602M1Z7' },
  { name: 'CloudNest Systems', industry: 'Cloud & SaaS', size: '50 – 200', city: 'Bangalore', web: 'cloudnest.io', gst: '29AALCC1203N1Z2' },
  { name: 'EduSpark Learning', industry: 'EdTech', size: '10 – 50', city: 'Kolkata', web: 'eduspark.in', gst: '19AAMCE5534P1Z6' },
  { name: 'Swift Logistics', industry: 'Logistics', size: '1000+', city: 'Ahmedabad', web: 'swiftlogistics.in', gst: '24AANCS8845Q1Z0' },
];
const RECRUITER_NAMES = ['Amit Verma', 'Karan Mehta', 'Vikram Rao', 'Meera Iyer', 'Ravi Shankar', 'Shalini Bose', 'Farhan Ali', 'Deepa Nair', 'Sunil Yadav', 'Tanvi Shah', 'Gaurav Malhotra', 'Neeraj Pillai', 'Aisha Khan', 'Rohan Bhatt', 'Lata Krishnan', 'Varun Sethi', 'Pallavi Ghosh', 'Mohit Arora'];
const DESIGNATIONS = ['HR Manager', 'Talent Acquisition Lead', 'Founder', 'Recruitment Specialist', 'HR Business Partner', 'Hiring Manager'];
const PLANS = ['Basic', 'Professional', 'Enterprise'];

export const recruiters: RecruiterDetails[] = RECRUITER_NAMES.map((name, i) => {
  const c = COMPANIES[i % COMPANIES.length];
  const approval = i === 1 || i === 2 || i === 9 || i === 15 ? 'PENDING' : i === 4 ? 'REJECTED' : 'APPROVED';
  const jobsPosted = approval === 'APPROVED' ? int(2, 24) : 0;
  return {
    id: `r${i + 1}`,
    name,
    email: `${name.split(' ')[0].toLowerCase()}@${c.web || 'quickhire.in'}`,
    phone: `9${int(100000000, 999999999)}`,
    designation: pick(DESIGNATIONS),
    company: { id: `c${(i % COMPANIES.length) + 1}`, name: c.name, industry: c.industry, location: c.city },
    status: i === 2 || i === 4 || i === 12 ? 'INACTIVE' : 'ACTIVE',
    approval,
    registeredAt: i < 3 ? hoursAgo(5 + i * 9) : daysAgo(i * 4 + int(0, 3)),
    jobsPosted,
    plan: approval === 'APPROVED' ? pick(PLANS) : undefined,
    activeJobs: Math.floor(jobsPosted * 0.6),
    totalHires: approval === 'APPROVED' ? int(0, 90) : 0,
    lastLoginAt: hoursAgo(int(1, 200)),
    rejectionReason: approval === 'REJECTED' ? 'Company documents could not be verified (missing GSTIN).' : undefined,
    companyProfile: {
      id: `c${(i % COMPANIES.length) + 1}`,
      name: c.name,
      industry: c.industry,
      size: c.size,
      location: c.city,
      website: c.web || undefined,
      gstin: c.gst || undefined,
      foundedYear: int(1998, 2021),
      verified: approval === 'APPROVED',
      about: `${c.name} is a ${c.industry.toLowerCase()} company headquartered in ${c.city}, hiring across technology, operations and business roles.`,
    },
  };
});

/* ───────────── Job seekers ───────────── */
export const jobSeekers: JobSeekerProfile[] = Array.from({ length: 46 }, (_, i) => {
  const name = `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`;
  const [headline, skills] = HEADLINES[i % HEADLINES.length];
  const years = int(0, 8);
  const location = CITIES[(i * 3) % CITIES.length];
  const hasResume = i % 6 !== 4;
  return {
    id: `js${i + 1}`,
    name,
    email: `${name.toLowerCase().replace(' ', '.')}${i > 19 ? i : ''}@gmail.com`,
    phone: `${pick(['9', '8', '7'])}${int(100000000, 999999999)}`,
    headline,
    location,
    experience: years === 0 ? 'Fresher' : `${years}+ years`,
    skills,
    status: i % 9 === 3 ? 'INACTIVE' : 'ACTIVE',
    verified: i % 4 !== 3,
    registeredAt: i < 4 ? hoursAgo(2 + i * 5) : daysAgo(i * 2 + int(0, 2)),
    applicationsCount: int(0, 28),
    hasResume,
    gender: i % 2 === 0 ? 'Male' : 'Female',
    dateOfBirth: new Date(1993 + (i % 9), i % 12, (i % 27) + 1).toISOString(),
    summary: `${headline} with ${years === 0 ? 'strong academic projects' : `${years} years of experience`} in ${skills.join(', ')}. Looking for opportunities in ${location}.`,
    expectedSalary: `₹${4 + years * 2} LPA`,
    currentSalary: years === 0 ? undefined : `₹${3 + years * 2} LPA`,
    noticePeriod: years === 0 ? 'Immediate' : pick(['15 days', '30 days', '60 days']),
    education: [
      { id: `ed${i}a`, degree: pick(['B.Tech, Computer Science', 'B.Com', 'BCA', 'MBA, HR', 'B.Sc, Statistics']), institution: pick(['Pune University', 'Anna University', 'Delhi University', 'VIT Vellore', 'Osmania University']), startYear: 2014 + (i % 6), endYear: 2018 + (i % 6) },
    ],
    workExperience:
      years === 0
        ? []
        : [
            { id: `we${i}a`, title: headline, company: pick(COMPANIES).name, startDate: daysAgo(365 * Math.min(years, 3)), description: `Working on ${skills[0]} and ${skills[1]} for client projects.` },
            ...(years > 3 ? [{ id: `we${i}b`, title: `Junior ${headline}`, company: pick(COMPANIES).name, startDate: daysAgo(365 * years), endDate: daysAgo(365 * 3) }] : []),
          ],
    resume: hasResume
      ? { id: `res${i}`, fileName: `${name.replace(' ', '_')}_Resume.pdf`, url: '', uploadedAt: daysAgo(i + 1), sizeKb: int(120, 900) }
      : undefined,
    lastLoginAt: hoursAgo(int(1, 300)),
    registrationSource: pick(['Android app', 'iOS app', 'Website']),
  };
});

/* ───────────── Jobs ───────────── */
const JOB_TITLES = ['Frontend Developer', 'UI/UX Designer', 'Sales Executive', 'Backend Developer', 'Full Stack Developer', 'Data Analyst', 'HR Executive', 'Accountant', 'Customer Support Associate', 'Digital Marketing Executive', 'Business Analyst', 'Android Developer', 'Store Manager', 'Site Engineer', 'Staff Nurse', 'Content Writer'];
const SALARIES = ['₹2.5L – ₹4L', '₹4L – ₹8L', '₹5L – ₹10L', '₹8L – ₹14L', '₹10L – ₹18L', '₹3L – ₹5L'];
const EXPERIENCES = ['Fresher', '0–2 years', '1–3 years', '2–4 years', '3–5 years', '4–6 years'];
const approvedRecruiters = recruiters.filter(r => r.approval !== 'REJECTED');

export const jobs: JobDetails[] = Array.from({ length: 42 }, (_, i) => {
  const rec = approvedRecruiters[i % approvedRecruiters.length];
  const title = JOB_TITLES[i % JOB_TITLES.length];
  const status: JobStatus = i < 7 ? 'PENDING' : i % 9 === 0 ? 'REJECTED' : i % 5 === 0 ? 'EXPIRED' : i % 13 === 0 ? 'CLOSED' : 'ACTIVE';
  const postedAt = i < 7 ? hoursAgo(2 + i * 6) : daysAgo(i + int(0, 3));
  const posted = new Date(postedAt).getTime();
  const expiresAt = status === 'EXPIRED' ? daysAgo(int(1, 6)) : new Date(posted + 30 * 86400000).toISOString();
  const skills = HEADLINES.find(h => h[0] === title)?.[1] ?? ['Communication', 'MS Office', 'Teamwork'];
  return {
    id: `j${i + 1}`,
    title,
    companyId: rec.company.id ?? '',
    companyName: rec.company.name,
    recruiterId: rec.id,
    recruiterName: rec.name,
    location: i % 7 === 3 ? 'Remote' : rec.company.location ?? '',
    jobType: i % 11 === 5 ? 'INTERNSHIP' : i % 8 === 6 ? 'PART_TIME' : i % 10 === 4 ? 'CONTRACT' : 'FULL_TIME',
    workMode: i % 7 === 3 ? 'REMOTE' : i % 4 === 1 ? 'HYBRID' : 'ONSITE',
    salary: pick(SALARIES),
    experience: pick(EXPERIENCES),
    openings: int(1, 10),
    applicationsCount: status === 'PENDING' || status === 'REJECTED' ? 0 : int(3, 64),
    status,
    postedAt,
    expiresAt,
    description: `We are looking for a ${title} to join ${rec.company.name}. You will work with a collaborative team and contribute to day-to-day delivery.`,
    responsibilities: [
      `Own day-to-day ${title.toLowerCase()} responsibilities`,
      'Collaborate with cross-functional teams',
      'Report progress to the reporting manager',
    ],
    skills,
    qualification: pick(['Any graduate', 'B.Tech / B.E.', 'MBA preferred', 'Diploma or above']),
    rejectionReason: status === 'REJECTED' ? 'Job description asks candidates for a registration fee.' : undefined,
    views: int(40, 2400),
  };
});

/* ───────────── Verification, placements, complaints, broadcasts, billing ───────────── */
/** Candidate verification (KYC) requests. */
export const verifications: VerificationRequest[] = [
  { id: 'v1', kind: 'CANDIDATE', subjectId: 'js3', name: 'Neha Verma', submittedBy: 'Neha Verma', documents: ['Aadhaar Card', 'Resume'], submittedAt: hoursAgo(3), status: 'PENDING' },
  { id: 'v2', kind: 'CANDIDATE', subjectId: 'js4', name: 'Sakshi Mehar', submittedBy: 'Sakshi Mehar', documents: ['PAN Card', 'Degree Certificate'], submittedAt: daysAgo(1), status: 'PENDING' },
  { id: 'v3', kind: 'CANDIDATE', subjectId: 'js9', name: 'Karthik Rao', submittedBy: 'Karthik Rao', documents: ['Aadhaar Card', 'Experience Letter'], submittedAt: daysAgo(1), status: 'PENDING' },
  { id: 'v4', kind: 'CANDIDATE', subjectId: 'js12', name: 'Divya Gupta', submittedBy: 'Divya Gupta', documents: ['Degree Certificate'], submittedAt: daysAgo(2), status: 'PENDING' },
  { id: 'v5', kind: 'CANDIDATE', subjectId: 'js1', name: 'Rohit Sharma', submittedBy: 'Rohit Sharma', documents: ['Aadhaar Card', 'Experience Letter'], submittedAt: daysAgo(10), status: 'VERIFIED' },
  { id: 'v6', kind: 'CANDIDATE', subjectId: 'js2', name: 'Priya Singh', submittedBy: 'Priya Singh', documents: ['PAN Card', 'Resume'], submittedAt: daysAgo(12), status: 'VERIFIED' },
  { id: 'v7', kind: 'CANDIDATE', subjectId: 'js7', name: 'Arjun Nair', submittedBy: 'Arjun Nair', documents: ['Blurred ID photo'], submittedAt: daysAgo(9), status: 'REJECTED' },
];

/* ───────────── Branches, states & cities ───────────── */
export const states: StateItem[] = [
  { id: 'st1', name: 'Karnataka', code: 'KA', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st2', name: 'Maharashtra', code: 'MH', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st3', name: 'Telangana', code: 'TG', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st4', name: 'Delhi', code: 'DL', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st5', name: 'Tamil Nadu', code: 'TN', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st6', name: 'Uttar Pradesh', code: 'UP', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st7', name: 'Haryana', code: 'HR', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st8', name: 'West Bengal', code: 'WB', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st9', name: 'Gujarat', code: 'GJ', status: 'ACTIVE', citiesCount: 0, branchesCount: 0 },
  { id: 'st10', name: 'Odisha', code: 'OD', status: 'INACTIVE', citiesCount: 0, branchesCount: 0 },
];

const CITY_SEED: [string, string][] = [
  ['Bangalore', 'st1'], ['Mysore', 'st1'], ['Mumbai', 'st2'], ['Pune', 'st2'], ['Nagpur', 'st2'], ['Hyderabad', 'st3'],
  ['New Delhi', 'st4'], ['Chennai', 'st5'], ['Coimbatore', 'st5'], ['Noida', 'st6'], ['Lucknow', 'st6'], ['Gurugram', 'st7'],
  ['Kolkata', 'st8'], ['Ahmedabad', 'st9'], ['Surat', 'st9'], ['Bhubaneswar', 'st10'],
];

export const cities: CityItem[] = CITY_SEED.map(([name, stateId], i) => ({
  id: `ct${i + 1}`,
  name,
  stateId,
  stateName: states.find(s => s.id === stateId)!.name,
  status: stateId === 'st10' ? 'INACTIVE' : 'ACTIVE',
  branchesCount: 0,
}));

const BRANCH_SEED: [string, string, string][] = [
  ['Bangalore – Koramangala', 'ct1', 'Anil Kumar'], ['Bangalore – Whitefield', 'ct1', 'Shreya Rao'], ['Mumbai – Andheri', 'ct3', 'Rakesh Jain'],
  ['Pune – Hinjewadi', 'ct4', 'Sonal Patil'], ['Hyderabad – HITEC City', 'ct6', 'Venkat Reddy'], ['Delhi – Connaught Place', 'ct7', 'Neeraj Sharma'],
  ['Chennai – T. Nagar', 'ct8', 'Lakshmi Iyer'], ['Noida – Sector 62', 'ct10', 'Amit Tyagi'], ['Gurugram – Cyber City', 'ct12', 'Ritu Malik'],
  ['Kolkata – Salt Lake', 'ct13', 'Sourav Das'], ['Ahmedabad – SG Highway', 'ct14', 'Hetal Shah'],
];

export const branches: Branch[] = BRANCH_SEED.map(([name, cityId, manager], i) => {
  const city = cities.find(c => c.id === cityId)!;
  return {
    id: `br${i + 1}`,
    name,
    code: `YY-${city.name.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(2, '0')}`,
    stateId: city.stateId,
    stateName: city.stateName,
    cityId,
    cityName: city.name,
    address: `${name.split('– ')[1]}, ${city.name}`,
    managerName: manager,
    phone: `98${String(10000000 + i * 1234567).slice(0, 8)}`,
    email: `${city.name.toLowerCase().replace(/\s/g, '')}${i + 1}@yyjcpl.com`,
    status: i === 9 ? 'INACTIVE' : 'ACTIVE',
  };
});

/** Keeps the derived counts in sync after sample edits. */
export function recountLocations() {
  cities.forEach(c => {
    c.branchesCount = branches.filter(b => b.cityId === c.id).length;
    c.stateName = states.find(s => s.id === c.stateId)?.name ?? c.stateName;
  });
  states.forEach(s => {
    s.citiesCount = cities.filter(c => c.stateId === s.id).length;
    s.branchesCount = branches.filter(b => b.stateId === s.id).length;
  });
}
recountLocations();

export const placements: Placement[] = [
  { id: 'pl1', candidateName: 'Sakshi Mehar', jobTitle: 'Data Analyst', companyName: 'Infosoft Pvt Ltd', ctc: '₹6.5 LPA', offeredAt: daysAgo(1), joiningDate: daysAgo(-14), status: 'OFFERED' },
  { id: 'pl2', candidateName: 'Arjun Nair', jobTitle: 'Backend Developer', companyName: 'XYZ Technologies', ctc: '₹12 LPA', offeredAt: daysAgo(18), joiningDate: daysAgo(3), status: 'JOINED' },
  { id: 'pl3', candidateName: 'Pooja Desai', jobTitle: 'UI/UX Designer', companyName: 'Infosoft Pvt Ltd', ctc: '₹8 LPA', offeredAt: daysAgo(25), joiningDate: daysAgo(10), status: 'JOINED' },
  { id: 'pl4', candidateName: 'Manish Gupta', jobTitle: 'Sales Executive', companyName: 'BrightSoft Solutions', ctc: '₹3.6 LPA', offeredAt: daysAgo(20), joiningDate: daysAgo(5), status: 'DROPPED' },
  { id: 'pl5', candidateName: 'Kavya Reddy', jobTitle: 'QA Engineer', companyName: 'CloudNest Systems', ctc: '₹7 LPA', offeredAt: daysAgo(4), joiningDate: daysAgo(-20), status: 'OFFERED' },
  { id: 'pl6', candidateName: 'Harsh Patel', jobTitle: 'Store Manager', companyName: 'GreenLeaf Retail', ctc: '₹5.2 LPA', offeredAt: daysAgo(32), joiningDate: daysAgo(15), status: 'JOINED' },
];

export const complaints: Complaint[] = [
  { id: 'CP1', subject: 'Recruiter asked for money', raisedBy: 'Sakshi Mehar', raisedByType: 'JOB_SEEKER', description: 'A recruiter from Quick Hire asked me to pay a registration fee before the interview.', createdAt: hoursAgo(4), status: 'OPEN', priority: 'HIGH' },
  { id: 'CP2', subject: 'Unable to upload resume', raisedBy: 'Rahul Kumar', raisedByType: 'JOB_SEEKER', description: 'PDF upload keeps failing at 90% on my phone.', createdAt: daysAgo(1), status: 'IN_PROCESS', priority: 'MEDIUM' },
  { id: 'CP3', subject: 'Payment deducted twice', raisedBy: 'Karan Mehta', raisedByType: 'RECRUITER', description: 'I was charged twice for the Basic plan this month.', createdAt: daysAgo(2), status: 'OPEN', priority: 'HIGH' },
  { id: 'CP4', subject: 'Fake candidate profiles', raisedBy: 'Amit Verma', raisedByType: 'RECRUITER', description: 'Several applicants have identical resumes with different names.', createdAt: daysAgo(5), status: 'RESOLVED', priority: 'LOW' },
  { id: 'CP5', subject: 'Job post stuck in review', raisedBy: 'Meera Iyer', raisedByType: 'RECRUITER', description: 'My job post has been pending approval for 3 days.', createdAt: daysAgo(3), status: 'IN_PROCESS', priority: 'MEDIUM' },
  { id: 'CP6', subject: 'Not receiving OTP', raisedBy: 'Ananya Iyer', raisedByType: 'JOB_SEEKER', description: 'Login OTP SMS never arrives on my Jio number.', createdAt: daysAgo(6), status: 'RESOLVED', priority: 'MEDIUM' },
];

export const broadcasts: Broadcast[] = [
  { id: 'b1', title: 'New feature: Resume builder', audience: 'JOB_SEEKERS', createdAt: daysAgo(2), createdBy: 'Super Admin', recipientCount: 240, message: 'Create a professional resume in minutes with our new templates.' },
  { id: 'b2', title: 'Diwali offer – 20% off', audience: 'RECRUITERS', createdAt: daysAgo(6), createdBy: 'Deepak Jain', recipientCount: 34, message: 'Upgrade to Professional or Enterprise and save 20% this festive season.' },
  { id: 'b3', title: 'Scheduled maintenance', audience: 'ALL', createdAt: daysAgo(14), createdBy: 'Super Admin', recipientCount: 274, message: 'YYJCPL Jobs will be unavailable on Sunday 2–4 AM for maintenance.' },
];

export const plans: SubscriptionPlan[] = [
  { id: 'p1', name: 'Basic', price: 999, durationDays: 30, jobLimit: '5 jobs', features: ['5 job posts', '50 applications', 'Email support'], subscribers: 64 },
  { id: 'p2', name: 'Professional', price: 1999, durationDays: 30, jobLimit: '20 jobs', features: ['20 job posts', '200 applications', 'Candidate search', 'Priority listing'], subscribers: 112, popular: true },
  { id: 'p3', name: 'Enterprise', price: 4999, durationDays: 30, jobLimit: 'Unlimited jobs', features: ['Unlimited job posts', 'Unlimited applications', 'Dedicated manager', 'Priority support'], subscribers: 23 },
];

export const subscriptions: Subscription[] = [
  { id: 's1', companyName: 'XYZ Technologies', planName: 'Professional', amount: 1999, startedAt: daysAgo(12), expiresAt: daysAgo(-18), jobsUsed: 12, jobsLimit: 20, status: 'ACTIVE' },
  { id: 's2', companyName: 'Infosoft Pvt Ltd', planName: 'Enterprise', amount: 4999, startedAt: daysAgo(26), expiresAt: daysAgo(-4), jobsUsed: 31, jobsLimit: null, status: 'EXPIRING' },
  { id: 's3', companyName: 'BrightSoft Solutions', planName: 'Basic', amount: 999, startedAt: daysAgo(1), expiresAt: daysAgo(-29), jobsUsed: 1, jobsLimit: 5, status: 'ACTIVE' },
  { id: 's4', companyName: 'NexGen Labs', planName: 'Basic', amount: 999, startedAt: daysAgo(45), expiresAt: daysAgo(15), jobsUsed: 5, jobsLimit: 5, status: 'EXPIRED' },
  { id: 's5', companyName: 'CloudNest Systems', planName: 'Professional', amount: 1999, startedAt: daysAgo(8), expiresAt: daysAgo(-22), jobsUsed: 6, jobsLimit: 20, status: 'ACTIVE' },
  { id: 's6', companyName: 'Pinnacle Finserv', planName: 'Enterprise', amount: 4999, startedAt: daysAgo(40), expiresAt: daysAgo(10), jobsUsed: 18, jobsLimit: null, status: 'CANCELLED' },
];

export const payments: Payment[] = [
  { id: 'TXN10231', companyName: 'XYZ Technologies', planName: 'Professional', amount: 1999, paidAt: hoursAgo(7), method: 'UPI', status: 'SUCCESS' },
  { id: 'TXN10230', companyName: 'BrightSoft Solutions', planName: 'Basic', amount: 999, paidAt: daysAgo(1), method: 'Card', status: 'SUCCESS' },
  { id: 'TXN10229', companyName: 'BrightSoft Solutions', planName: 'Basic', amount: 999, paidAt: daysAgo(1), method: 'Card', status: 'PENDING' },
  { id: 'TXN10228', companyName: 'NexGen Labs', planName: 'Enterprise', amount: 4999, paidAt: daysAgo(3), method: 'Net Banking', status: 'FAILED' },
  { id: 'TXN10227', companyName: 'Infosoft Pvt Ltd', planName: 'Enterprise', amount: 4999, paidAt: daysAgo(5), method: 'UPI', status: 'SUCCESS' },
  { id: 'TXN10226', companyName: 'CloudNest Systems', planName: 'Professional', amount: 1999, paidAt: daysAgo(8), method: 'UPI', status: 'SUCCESS' },
  { id: 'TXN10198', companyName: 'BrightSoft Solutions', planName: 'Basic', amount: 999, paidAt: daysAgo(30), method: 'Card', status: 'REFUNDED' },
];

/** Platform-wide totals the sample lists don't cover (shown on Dashboard & Reports). */
export const PLATFORM_TOTALS = {
  jobSeekers: 12480,
  recruiters: 1846,
  jobs: 4120,
  activeJobs: 3215,
  expiredJobs: 640,
  applications: 48920,
  /** Revenue (₹), same figure as the mobile admin app. */
  revenueThisMonth: 486500,
  revenueLastMonth: 431200,
  totalRevenue: 3842000,
  /** Revenue per month, oldest first (₹). */
  monthlyRevenue: [352000, 389500, 401800, 418900, 431200, 486500],
};

/** Demo login – sample mode only. */
export const DEMO_LOGIN = { email: 'admin@yyjcpl.com', password: 'Admin@123' };
