# Project Guidelines & Engineering Rules (AttendanceSystem + fingerprint-system)

These rules apply to all work across the Backend (`C:\AttendanceSystem\attendance-system`) and Frontend (`C:\fingerprint-system`).

## 1. Architecture & Fix Ownership
- **No Frontend Workarounds ("لا ترقع من الفرونت")**: Never patch or work around backend bugs, missing data, or business logic issues in the frontend. If the proper fix belongs in the backend, stop/inform the user and implement the fix in the backend properly.
- **Logic Review**: If you notice flawed, inconsistent, or risky business logic in either the backend or frontend, proactively point it out to the user and propose fixing it.

## 2. Code Quality & Consistency
- **Clean, Readable Code**: Write clean, well-structured, self-explanatory code. Keep functions focused and avoid unnecessary complexity.
- **No Dead Code**: Remove unused imports, variables, commented-out blocks, and unreachable/dead code when touching files.
- **Single Pattern Across the Project**: Follow the established patterns and styles of the project (e.g., `action-buttons.css` + `excel.util.ts` in Angular; MediatR CQRS + `ResponseDto<T>` + `PagedResult<T>` in .NET). If an existing pattern has a flaw or inconsistency, alert the user so it can be standardized cleanly.

## 3. Verification After Every Change
- **Always Build After Edits**:
  - **Backend**: Run `dotnet build` on `C:\AttendanceSystem\attendance-system\AttendanceSystem.Api.slnx` after any backend change.
  - **Frontend**: Run `npm run build` (or `npx ng build`) in `C:\fingerprint-system` after any frontend change.
- Report the exact build result (pass/fail) in the final response.
