# Frontend routes

Source of truth: `src/router/AppRouter.tsx`. Stack: Vite + React 19 + React Router 7, Tailwind (CDN), i18next (vi/en).
Auth state lives in `src/context/AuthContext.jsx`; HTTP goes through `src/services/apiClient.js`.

## Public (`MainLayout`)
| Path | View |
| --- | --- |
| `/` | `views/common/HomePage.jsx` |
| `/jobs`, `/jobs/:id` | `views/candidate/JobList.jsx`, `views/candidate/JobDetail.jsx` |
| `/companies` | `views/common/CompanyList.jsx` |
| `/cv-templates` | `views/common/CreateCV.jsx` (`/create-cv` redirects here) |
| `/cv-templates/studio` | `views/candidate/CVTemplates.jsx` |
| `/it-jobs`, `/it-jobs/:category` | `views/directory/JobDirectory.jsx` |
| `/p/:id` | `views/candidate/PublicCandidateProfile.jsx` |

## Auth
| Path | View |
| --- | --- |
| `/auth/login`, `/auth/register`, `/auth/forgotpassword` | `views/auth/*` (`AuthLayout`) |
| `/accept-invitation`, `/auth/accept-invitation` | `views/auth/AcceptInvitation.jsx` |
| `/employer/login` | `views/auth/EmployerLogin.jsx` |
| `/admin/login` | `views/admin/AdminLogin.jsx` |

## Candidate (roles `CANDIDATE`, `STUDENT`)
`/profile`, `/candidate/{dashboard,overview,cv-management,my-cvs,jobs,jobs/:id,my-applications,job-invitations,settings}`,
plus full-screen `/candidate/cv-templates` and `/candidate/cv-builder`. `/student/*` redirects to `/candidate`.

## Employer (role `EMPLOYER`, `EmployerLayout`)
`/employer/{dashboard,onboarding,company-settings,create-job,my-jobs,candidates,posts/:postId/applications,talent-pool,analytics,candidates/:id,jobs/:id,jobs/:id/edit}`.
`/employer/profile` redirects to `company-settings`.

## Admin (roles `ADMIN`, `SYSTEM_ADMIN`, `SUPER_ADMIN`, `AdminLayout`)
`/admin/{dashboard,users,job-posts,job-hidden,skills,settings}`.

## Notes
- Unknown paths redirect to `/`. Admin users visiting public pages are redirected to `/admin/dashboard`.
- Design tokens: primary `#00873d` (white text passes AA), bright accent `#00b14f`, hero band `#0d4426`, ground `#f3f5f7`; font Be Vietnam Pro. Job-board layout modelled on TopCV. Mockups live in `../stitch_it_job_search_portal`.
- The earlier Redux/TypeScript auth stack (`pages/`, `features/`, `store/`, `api/`) was unused and moved to `legacy-backup/`.
