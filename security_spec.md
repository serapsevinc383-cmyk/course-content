# Security Specification — DersAtölyesi

## 1. Data Invariants
1. **Teacher Private Workspace**: `absentNotes`, `lessonPlans`, and `favorites` under `/teachers/{teacherId}` belong strictly to `teacherId == request.auth.uid` with verified email. No other user (student or other teacher) can read, list, or mutate them.
2. **Classroom Code Integrity**: `/classrooms/{classCode}` uses an uppercase alphanumeric `classCode` (`^[A-Z0-9]{4,12}$`) matching `data.classCode == classCode`. Only the owning teacher (`ownerId == request.auth.uid`) can list their classrooms or mutate/delete them. Single-document `get` by exact `classCode` exposes zero student PII so students can join with a class code.
3. **Assignment Master Gate**: `/classrooms/{classCode}/assignments/{assignmentId}` can only be created, updated, or deleted by the verified `ownerId` of the parent `/classrooms/{classCode}` document.
4. **Student Submission Integrity**: `/classrooms/{classCode}/submissions/{submissionId}` requires an authenticated verified user whose `studentId == request.auth.uid`, referencing an existing parent classroom and assignment, and allows reads only by the submitting student or the classroom owner.
5. **Temporal & Structural Integrity**: Every document enforces `hasAll` + `hasOnly`, explicit string `.size()` bounds, integer range checks (`classSize` 1–60, `durationMinutes` 1–40), immutable `ownerId`/`teacherId`/`createdAt`, and `request.time` timestamp validation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Classroom Create**: `{ classCode: "FEN5A2", ownerId: uid, isAdmin: true, ... }` -> Rejected by `hasOnly`.
2. **Owner Spoofing on Classroom Create**: `{ classCode: "FEN5A2", ownerId: "other_teacher_uid", ... }` -> Rejected by `data.ownerId == request.auth.uid`.
3. **Unverified Email Write**: Authenticated user with `email_verified: false` creating a classroom -> Rejected by `isVerifiedUser()`.
4. **ID Poisoning Path**: `/classrooms/A_VERY_LONG_INVALID_ID_WITH_$CHARS` -> Rejected by `isValidClassCode(classCode)`.
5. **Cross-Teacher Absent Note Read**: Teacher B reads `/teachers/teacherA/absentNotes/note1` -> Rejected by `isOwner(teacherId)`.
6. **Student Listing All Classrooms**: Student runs collection query on `/classrooms` -> Rejected by `allow list: if isSignedIn() && resource.data.ownerId == request.auth.uid`.
7. **Duration Over 1 Class Hour (>40 min)**: Creating an assignment with `durationMinutes: 90` -> Rejected by `durationMinutes >= 1 && durationMinutes <= 40`.
8. **Invalid Assignment Type**: Creating assignment with `assignmentType: "admin_override"` -> Rejected by enum allowlist.
9. **Client Timestamp Forgery**: Creating a lesson plan with `createdAt: Timestamp(2020-01-01)` -> Rejected by `incoming().createdAt == request.time`.
10. **Immutable Field Mutation**: Updating `classrooms/FEN5A2` to change `ownerId` or `createdAt` -> Rejected by immutability check and `affectedKeys().hasOnly(...)`.
11. **Oversized String DoS**: Writing `objective` of 5000 chars (> 300 maxLength) -> Rejected by `.size() <= 300`.
12. **Orphaned / Unowned Assignment Write**: Non-owner teacher attempts to create assignment inside another teacher's `/classrooms/FEN5A2/assignments/a1` -> Rejected by Master Gate `get(...).data.ownerId == request.auth.uid`.
