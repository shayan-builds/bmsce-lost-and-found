import React, {
  lazy,
  Suspense,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react"

import { AnimatePresence, motion } from "motion/react"

import {
  User,
  Item,
  Claim,
  VaultRecord,
  DisposalRecord,
  StudentScreen,
  AdminScreen,
} from "./types"

import {
  createItemReport,
  fetchBrowseableItems,
  type CreateItemReportInput,
} from "./lib/items"

import {
  createClaim,
  fetchClaimsForAdmin,
  fetchMyClaims,
  updateClaimDecision,
  type ClaimDecision,
} from "./lib/claims"

import {
  fetchAdminItemReports,
  updateItemReportVerification,
  type AdminItemReport,
  type ItemReportStatus,
} from "./lib/itemReports"

import {
  assignItemToVault,
  fetchApprovedClaimForVaultItem,
  fetchVaultData,
  releaseVaultItem,
} from "./lib/vault"

import {
  executeDisposal,
  fetchDisposalSchedule,
  type DisposalMethod,
} from "./lib/disposals"

// Auth Components

const LoginScreen = lazy(() => import("./components/auth/LoginScreen"))

// Student Components

import StudentHeader from "./components/student/StudentHeader"

const StudentDashboard = lazy(
  () => import("./components/student/StudentDashboard"),
)

const ReportWizard = lazy(() => import("./components/student/ReportWizard"))

const MyClaims = lazy(() => import("./components/student/MyClaims"))

const StudentAnalytics = lazy(
  () => import("./components/student/StudentAnalytics"),
)

import StudentFooter from "./components/student/StudentFooter"

import MobileTabBar from "./components/student/MobileTabBar"

import ItemDetailModal from "./components/student/ItemDetailModal"

import ClaimModal from "./components/student/ClaimModal"

// Admin Components

import AdminSidebar from "./components/admin/AdminSidebar"

import AdminHeader from "./components/admin/AdminHeader"

import AdminOverview from "./components/admin/AdminOverview"

import VerificationQueue from "./components/admin/VerificationQueue"

import ItemReportsQueue from "./components/admin/ItemReportsQueue"

import VaultManagement from "./components/admin/VaultManagement"

import DisposalSchedule from "./components/admin/DisposalSchedule"

import AuditLogs from "./components/admin/AuditLogs"

import RecoveryAnalytics from "./components/admin/RecoveryAnalytics"

// Common Components

import GlobalSearchModal from "./components/common/GlobalSearchModal"

import { ShieldAlert } from "lucide-react"

import Button from "./components/common/Button"

import { supabase } from "./lib/supabase"

type ProfileRow = Record<string, unknown>

function mapProfileToUser(profile: ProfileRow, authEmail: string): User {
  if (typeof profile.user_id !== "string") {
    throw new Error(
      "Your account profile is missing its user ID. Contact a portal administrator.",
    )
  }

  const role = profile.role

  if (role !== "student" && role !== "admin") {
    throw new Error(
      "Your profile has no valid access role. Contact a portal administrator.",
    )
  }

  const email = typeof profile.email === "string" ? profile.email : authEmail

  const profileName = profile.full_name

  const name =
    typeof profileName === "string" && profileName.trim()
      ? profileName.trim()
      : email.split("@")[0]

  return {
    id: profile.user_id,

    email,

    name,

    role,

    department:
      typeof profile.department === "string" ? profile.department : undefined,

    usn: typeof profile.usn === "string" ? profile.usn : undefined,

    staffId:
      typeof profile.staff_id === "string" ? profile.staff_id : undefined,

    avatar:
      typeof profile.avatar === "string"
        ? profile.avatar
        : name.slice(0, 2).toUpperCase(),
  }
}

function clearBrowseFilterQuery() {
  const params = new URLSearchParams(window.location.search)

  for (const key of ["location", "floor", "status", "cat", "q"])
    params.delete(key)

  const query = params.toString()

  const nextUrl = `${window.location.pathname}${
    query ? `?${query}` : ""
  }${window.location.hash}`

  window.history.replaceState(window.history.state, "", nextUrl)
}

export default function App() {
  // Auth state is restored from Supabase and paired with the user's public profile.

  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const [authUserId, setAuthUserId] = useState<string | null>(null)

  const [authEmail, setAuthEmail] = useState("")

  const [authLoading, setAuthLoading] = useState(true)

  const [authError, setAuthError] = useState<string | undefined>()

  const authIdentityRef = useRef<string | null>(null)

  const [currentView, setCurrentView] = useState<"student" | "admin">("student")

  // Screen Navigations

  const [studentScreen, setStudentScreen] = useState<StudentScreen>("dashboard")

  const [reportLocationPrefill, setReportLocationPrefill] = useState<{
    locationId?: string
    floor?: number
  } | null>(null)

  const [adminScreen, setAdminScreen] = useState<AdminScreen>("overview")

  // Core Database States

  const [items, setItems] = useState<Item[]>([])

  const [itemsLoading, setItemsLoading] = useState(false)

  const [itemsError, setItemsError] = useState<string | null>(null)

  const itemsRequestIdRef = useRef(0)

  const [adminClaims, setAdminClaims] = useState<Claim[]>([])

  const [adminClaimsLoading, setAdminClaimsLoading] = useState(false)

  const [adminClaimsError, setAdminClaimsError] = useState<string | null>(null)

  const adminClaimsRequestIdRef = useRef(0)

  const [adminItemReports, setAdminItemReports] = useState<AdminItemReport[]>(
    [],
  )

  const [adminItemReportsLoading, setAdminItemReportsLoading] = useState(false)

  const [adminItemReportsError, setAdminItemReportsError] =
    useState<string | null>(null)

  const adminItemReportsRequestIdRef = useRef(0)

  const [studentClaims, setStudentClaims] = useState<Claim[]>([])

  const [studentClaimsLoading, setStudentClaimsLoading] = useState(false)

  const [studentClaimsError, setStudentClaimsError] = useState<string | null>(
    null,
  )

  const studentClaimsRequestIdRef = useRef(0)

  const [vaultRecords, setVaultRecords] = useState<VaultRecord[]>([])

  const [vaultLoading, setVaultLoading] = useState(false)

  const [vaultError, setVaultError] = useState<string | null>(null)

  const [disposalRecords, setDisposalRecords] = useState<DisposalRecord[]>([])

  const [disposalLoading, setDisposalLoading] = useState(false)

  const [disposalError, setDisposalError] = useState<string | null>(null)

  const [auditRefreshToken, setAuditRefreshToken] = useState(0)

  // Global Modals State

  const [detailItem, setDetailItem] = useState<Item | null>(null)

  const [claimTargetItem, setClaimTargetItem] = useState<Item | null>(null)

  const [searchModalOpen, setSearchModalOpen] = useState(false)

  // Theme initialization: read from localStorage and apply to document
  useEffect(() => {
    try {
      const stored = localStorage.getItem("bmsce-theme")
      if (stored === "light" || stored === "dark") {
        document.documentElement.dataset.theme = stored
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  useEffect(() => {
    let active = true

    let authEventObserved = false

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return

      authEventObserved = true

      const nextUserId = session?.user.id ?? null

      const nextEmail = session?.user.email ?? ""

      const nextIdentity = nextUserId ? `${nextUserId}:${nextEmail}` : null

      const identityChanged = authIdentityRef.current !== nextIdentity

      authIdentityRef.current = nextIdentity

      setAuthUserId(nextUserId)

      setAuthEmail(nextEmail)

      if (!session) {
        setCurrentUser(null)

        setAuthLoading(false)
      } else {
        // Token refreshes can fire when a background tab becomes active. The

        // profile effect only runs when the identity changes, so don't leave

        // same-user refreshes stuck on the session-restoration screen.

        if (identityChanged) {
          setAuthLoading(true)

          setAuthError(undefined)
        }
      }
    })

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return

        // A newer auth event wins over this one-time session snapshot.

        if (authEventObserved) return

        authIdentityRef.current = data.session
          ? `${data.session.user.id}:${data.session.user.email ?? ""}`
          : null

        if (error) {
          console.error("[auth] Session restoration failed", {
            stage: "get_session",
          })

          setAuthError(`Could not restore your session: ${error.message}`)

          setAuthLoading(false)

          return
        }

        setAuthUserId(data.session?.user.id ?? null)

        setAuthEmail(data.session?.user.email ?? "")

        if (data.session) setAuthLoading(true)

        if (!data.session) setAuthLoading(false)
      })
      .catch((error: unknown) => {
        if (!active) return

        if (authEventObserved) return

        console.error("[auth] Session restoration failed", {
          stage: "get_session",
        })

        setAuthError(
          error instanceof Error
            ? error.message
            : "Could not restore your session.",
        )

        setAuthLoading(false)
      })

    return () => {
      active = false

      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!authUserId) {
      setCurrentUser(null)

      return
    }

    let active = true

    setAuthLoading(true)

    void (async () => {
      try {
        const { data, error } = await supabase

          .from("profiles")

          .select("user_id, full_name, email, role")

          .eq("user_id", authUserId)

          .maybeSingle()

        if (!active) return

        if (error) {
          console.error("[auth] Profile lookup failed", {
            stage: "profile_lookup",
            code: error.code,
          })

          throw new Error(
            `We signed you in, but could not read your account profile (${error.code}). Ask a portal administrator to check profile access for your account.`,
          )
        }

        if (!data) {
          console.warn("[auth] Profile row not found", {
            stage: "profile_lookup",
          })

          throw new Error(
            "We signed you in, but no public profile was found for this account. Ask a portal administrator to create or link your profile.",
          )
        }

        const user = mapProfileToUser(data as ProfileRow, authEmail)

        if (user.id !== authUserId) {
          throw new Error(
            "The loaded account profile does not match your signed-in account. Ask a portal administrator to check the profile user_id.",
          )
        }

        setCurrentUser(user)

        setCurrentView(user.role === "admin" ? "admin" : "student")

        if (user.role === "admin") setAdminScreen("overview")
        else setStudentScreen("dashboard")

        setAuthError(undefined)

        setAuthLoading(false)

        console.info("[auth] Profile loaded", {
          stage: "profile_loaded",
          role: user.role,
        })
      } catch (error) {
        if (!active) return

        setCurrentUser(null)

        const message =
          error instanceof Error
            ? error.message
            : "We signed you in, but could not load your account profile. Ask a portal administrator to check the profile row and access policies."

        if (
          !(
            error instanceof Error &&
            (error.message.startsWith("We signed you in") ||
              error.message.startsWith("The loaded account profile"))
          )
        ) {
          console.error("[auth] Profile mapping failed", {
            stage: "profile_mapping",
          })
        }

        setAuthError(message)

        setAuthLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [authUserId, authEmail])

  const loadItems = useCallback(async () => {
    const requestId = ++itemsRequestIdRef.current

    setItemsLoading(true)

    setItemsError(null)

    try {
      const nextItems = await fetchBrowseableItems()

      if (itemsRequestIdRef.current !== requestId) return

      setItems(nextItems)
    } catch (error) {
      if (itemsRequestIdRef.current !== requestId) return

      const message =
        error instanceof Error ? error.message : "Unable to load campus items."

      console.error("[items] Failed to load campus items", {
        stage: "fetch_items",
        message,
      })

      setItems([])

      setItemsError(message)
    } finally {
      if (itemsRequestIdRef.current === requestId) {
        setItemsLoading(false)
      }
    }
  }, [])

  const loadVaultData = useCallback(async () => {
    if (currentUser?.role !== "admin") {
      setVaultRecords([])

      setVaultError(null)

      setVaultLoading(false)

      return
    }

    setVaultLoading(true)

    setVaultError(null)

    try {
      const data = await fetchVaultData(true)

      setVaultRecords(data.vaultRecords)

      setItems((prev) => {
        if (prev.length === 0) return data.items

        const byId = new Map(data.items.map((item) => [item.id, item]))

        return prev.map((item) => byId.get(item.id) ?? item)
      })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to load vault records."

      setVaultRecords([])

      setVaultError(message)
    } finally {
      setVaultLoading(false)
    }
  }, [currentUser?.role])

  const loadDisposalSchedule = useCallback(async () => {
    if (currentUser?.role !== "admin") {
      setDisposalRecords([])

      setDisposalError(null)

      setDisposalLoading(false)

      return
    }

    setDisposalLoading(true)

    setDisposalError(null)

    try {
      const records = await fetchDisposalSchedule(currentUser)

      setDisposalRecords(records)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to load disposal schedule."

      setDisposalError(message)
    } finally {
      setDisposalLoading(false)
    }
  }, [currentUser])

  useEffect(() => {
    if (!currentUser?.id) {
      itemsRequestIdRef.current += 1

      setItems([])

      setItemsError(null)

      setItemsLoading(false)

      setVaultRecords([])

      setVaultError(null)

      setVaultLoading(false)

      return
    }

    void loadItems()

    if (currentUser.role === "admin") {
      void loadVaultData()

      void loadDisposalSchedule()
    }
  }, [
    currentUser?.id,
    currentUser?.role,
    loadItems,
    loadVaultData,
    loadDisposalSchedule,
  ])

  const loadStudentClaims = useCallback(async () => {
    if (!currentUser) return

    const requestId = ++studentClaimsRequestIdRef.current

    setStudentClaimsLoading(true)

    setStudentClaimsError(null)

    try {
      const nextClaims = await fetchMyClaims(currentUser)

      if (studentClaimsRequestIdRef.current === requestId)
        setStudentClaims(nextClaims)
    } catch (error) {
      if (studentClaimsRequestIdRef.current !== requestId) return

      const message =
        error instanceof Error ? error.message : "Unable to load your claims."

      setStudentClaims([])

      setStudentClaimsError(message)
    } finally {
      if (studentClaimsRequestIdRef.current === requestId)
        setStudentClaimsLoading(false)
    }
  }, [currentUser])

  useEffect(() => {
    if (!currentUser || currentUser.role !== "student") {
      studentClaimsRequestIdRef.current += 1

      setStudentClaims([])

      setStudentClaimsError(null)

      setStudentClaimsLoading(false)

      return
    }

    void loadStudentClaims()
  }, [currentUser?.id, currentUser?.role, loadStudentClaims])

  const loadAdminClaims = useCallback(async () => {
    if (!currentUser || currentUser.role !== "admin") return

    const requestId = ++adminClaimsRequestIdRef.current

    setAdminClaimsLoading(true)

    setAdminClaimsError(null)

    try {
      const nextClaims = await fetchClaimsForAdmin(currentUser)

      if (adminClaimsRequestIdRef.current === requestId)
        setAdminClaims(nextClaims)
    } catch (error) {
      if (adminClaimsRequestIdRef.current !== requestId) return

      const message =
        error instanceof Error
          ? error.message
          : "Unable to load the verification queue."

      setAdminClaims([])

      setAdminClaimsError(message)
    } finally {
      if (adminClaimsRequestIdRef.current === requestId)
        setAdminClaimsLoading(false)
    }
  }, [currentUser])

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      adminClaimsRequestIdRef.current += 1

      setAdminClaims([])

      setAdminClaimsError(null)

      setAdminClaimsLoading(false)

      return
    }

    void loadAdminClaims()
  }, [currentUser?.id, currentUser?.role, loadAdminClaims])

  const loadAdminItemReports = useCallback(async () => {
    if (!currentUser || currentUser.role !== "admin") return

    const requestId = ++adminItemReportsRequestIdRef.current

    setAdminItemReportsLoading(true)

    setAdminItemReportsError(null)

    try {
      const nextReports = await fetchAdminItemReports(currentUser)

      if (adminItemReportsRequestIdRef.current === requestId)
        setAdminItemReports(nextReports)
    } catch (error) {
      if (adminItemReportsRequestIdRef.current !== requestId) return

      const message =
        error instanceof Error ? error.message : "Unable to load item reports."

      setAdminItemReports([])

      setAdminItemReportsError(message)
    } finally {
      if (adminItemReportsRequestIdRef.current === requestId)
        setAdminItemReportsLoading(false)
    }
  }, [currentUser])

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      adminItemReportsRequestIdRef.current += 1

      setAdminItemReports([])

      setAdminItemReportsError(null)

      setAdminItemReportsLoading(false)

      return
    }

    void loadAdminItemReports()
  }, [currentUser?.id, currentUser?.role, loadAdminItemReports])

  const navigateToReport = (locationId?: string, floor?: number) => {
    clearBrowseFilterQuery()

    setReportLocationPrefill({ locationId, floor })

    setStudentScreen("report")
  }

  // Keyboard shortcut listener (Cmd+K / Ctrl+K)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()

        setSearchModalOpen((prev) => !prev)
      }
    }

    window.addEventListener("keydown", handleKeyDown)

    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  // User Actions Handlers

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      setAuthError(`Could not sign out: ${error.message}`)

      return
    }

    setCurrentUser(null)

    setItems([])

    setItemsError(null)

    setItemsLoading(false)

    setDetailItem(null)

    setClaimTargetItem(null)

    setCurrentView("student")

    setStudentScreen("dashboard")
  }

  // Switch to Admin Portal (Pillar 1 requirement: strictly enforce admin role)

  const handleSwitchToAdmin = () => {
    if (currentUser?.role === "admin") {
      setCurrentView("admin")

      setAdminScreen("overview")
    }
  }

  // Submit new report from ReportWizard

  const handleNewReport = async (
    reportInput: CreateItemReportInput,
  ): Promise<Item> => {
    const newItem = await createItemReport(reportInput)

    const requestId = ++itemsRequestIdRef.current

    try {
      const refreshedItems = await fetchBrowseableItems()

      if (itemsRequestIdRef.current === requestId) {
        setItems(refreshedItems)

        setItemsError(null)
      }
    } catch (refreshError) {
      console.error("[items] Post-insert refresh failed", {
        stage: "post_insert_refresh",
        refreshError,
      })

      if (itemsRequestIdRef.current === requestId) {
        setItems((prev) =>
          prev.some((item) => item.id === newItem.id)
            ? prev
            : [newItem, ...prev],
        )
      }
    }

    return newItem
  }

  // Submit verification claim

  const handleSubmitClaim = async (
    claimData: Parameters<typeof createClaim>[0],
  ) => {
    if (!currentUser || currentUser.role !== "student") {
      throw new Error("Sign in with a student account to submit a claim.")
    }

    const newClaim = await createClaim(claimData, currentUser)

    setStudentClaims((prev) => [
      newClaim,
      ...prev.filter((claim) => claim.id !== newClaim.id),
    ])

    setStudentClaimsError(null)

    return newClaim
  }

  const handleUpdateClaimDecision = async (
    claimId: string,

    decision: ClaimDecision,

    rejectionReason?: string,
  ) => {
    if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Admin access is required to update a claim.")
    }

    const updated = await updateClaimDecision(
      currentUser,
      claimId,
      decision,
      rejectionReason,
    )

    setAdminClaims((prev) =>
      prev.map((claim) =>
        claim.id === updated.id
          ? {
              ...claim,
              status: updated.status,
              rejectionReason: updated.rejectionReason,
            }
          : claim,
      ),
    )
  }

  const handleUpdateItemReportVerification = async (
    reportId: string,

    verificationStatus: Exclude<ItemReportStatus, "pending">,
  ) => {
    if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Admin access is required to update an item report.")
    }

    const savedStatus = await updateItemReportVerification(
      currentUser,
      reportId,
      verificationStatus,
    )

    setAdminItemReports((prev) =>
      prev.map((report) =>
        report.id === reportId
          ? { ...report, verificationStatus: savedStatus }
          : report,
      ),
    )
  }

  // Admin Vault Assign

  const handleAssignStorage = async (
    itemId: string,

    vId: string,

    shlf: string,

    bn: string,
  ) => {
    const isAdmin = currentUser?.role === "admin"

    const staffName = currentUser?.name || "Campus Security"

    const { item: updatedItem, vaultRecord: updatedRecord } =
      await assignItemToVault({
        itemId,

        vaultId: vId,

        shelf: shlf,

        bin: bn,

        staffName,

        isAdmin,
      })

    setVaultRecords((prev) => {
      const exists = prev.some((r) => r.id === updatedRecord.id)

      if (exists) {
        return prev.map((r) => (r.id === updatedRecord.id ? updatedRecord : r))
      }

      return [updatedRecord, ...prev]
    })

    setItems((prev) =>
      prev.map((i) => (i.id === updatedItem.id ? updatedItem : i)),
    )
  }

  // Admin Vault Checkout

  const handleLoadApprovedClaim = async (itemId: string) => {
    return fetchApprovedClaimForVaultItem(itemId, currentUser?.role === "admin")
  }

  const handleCompleteCheckout = async (
    itemId: string,

    claimantId: string,

    confirmed: boolean,
  ) => {
    const isAdmin = currentUser?.role === "admin"

    const {
      item: updatedItem,
      vaultRecord: updatedRecord,
      claimId,
    } = await releaseVaultItem({
      itemId,

      claimantId,

      confirmed,

      isAdmin,
    })

    setVaultRecords((prev) =>
      prev.map((r) => (r.itemId === itemId ? updatedRecord : r)),
    )

    setItems((prev) =>
      prev.map((i) => (i.id === updatedItem.id ? updatedItem : i)),
    )

    // `complete_vault_checkout` persists the authoritative `item.handed_over`

    // event to `public.audit_logs` in the same database transaction.

    void claimId
  }

  // Admin Disposal Execution

  const handleExecuteDisposal = async (
    itemId: string,
    method: DisposalMethod,
  ) => {
    if (!currentUser || currentUser.role !== "admin") {
      throw new Error("Admin access is required to execute disposal.")
    }

    const result = await executeDisposal(currentUser, itemId, method)

    await Promise.all([loadDisposalSchedule(), loadVaultData(), loadItems()])

    setAuditRefreshToken((value) => value + 1)

    return result
  }

  // If unauthenticated, show Welcome / Login Screen (Pillar 1)

  if (authLoading) {
    return (
      <main
        className="min-h-screen bg-page"
        aria-label="Restoring your session"
      />
    )
  }

  if (!currentUser) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-page" />}>
        <LoginScreen initialError={authError} />
      </Suspense>
    )
  }

  // Access Denied Guard: If non-admin user attempts admin view

  if (currentView === "admin" && currentUser.role !== "admin") {
    return (
      <main className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-950/80 border border-red-500/40 text-red-400 flex items-center justify-center mb-4">
          <ShieldAlert size={36} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Access Restricted: Chief Proctor Privileges Required
        </h1>
        <p className="text-sm text-zinc-400 max-w-md mt-2">
          Your account (<code>{currentUser.email}</code>) is authenticated as a
          student and does not possess security administrator clearance.
        </p>
        <div className="mt-6 flex gap-3">
          <Button variant="primary" onClick={() => setCurrentView("student")}>
            Return to Student Dashboard
          </Button>
          <Button variant="outline" onClick={handleLogout}>
            Sign In with Different Account
          </Button>
        </div>
      </main>
    )
  }

  return (
    <div
      className={`app-theme min-h-screen ${
        currentView === "student" && studentScreen === "dashboard"
          ? "bg-transparent"
          : "bg-page"
      } text-body flex flex-col font-sans selection:bg-primary-to selection:text-accent-ink`}
    >
      {currentView === "student" ? (
        /* STUDENT VIEW (Pillar 3 & 4 & 5) */

        <div className="student-portal app-theme flex min-h-screen flex-col bg-page text-body">
          <StudentHeader
            currentScreen={studentScreen}
            onNavigate={(screen) => {
              if (screen === "report") navigateToReport()
              else setStudentScreen(screen)

              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
            user={currentUser}
            onLogout={handleLogout}
            onOpenSearch={() => setSearchModalOpen(true)}
            onSwitchToAdmin={
              currentUser.role === "admin" ? handleSwitchToAdmin : undefined
            }
          />

          <main id="main-content" className="flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={studentScreen}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <Suspense
                  fallback={<div className="min-h-[50vh]" aria-hidden="true" />}
                >
                  {studentScreen === "dashboard" && (
                    <StudentDashboard
                      items={items}
                      claims={studentClaims}
                      loading={itemsLoading}
                      claimsLoading={studentClaimsLoading}
                      error={itemsError}
                      onRetry={loadItems}
                      onOpenItem={(item) => setDetailItem(item)}
                      onNavigateToReport={navigateToReport}
                    />
                  )}

                  {studentScreen === "report" && (
                    <ReportWizard
                      user={currentUser}
                      initialLocationId={reportLocationPrefill?.locationId}
                      initialFloor={reportLocationPrefill?.floor}
                      onComplete={handleNewReport}
                      onCancel={() => setStudentScreen("dashboard")}
                    />
                  )}

                  {studentScreen === "claims" && (
                    <MyClaims
                      claims={studentClaims}
                      loading={studentClaimsLoading}
                      error={studentClaimsError}
                      onRetry={() => void loadStudentClaims()}
                      onOpenReport={() => navigateToReport()}
                    />
                  )}

                  {studentScreen === "analytics" && (
                    <StudentAnalytics
                      items={items}
                      loading={itemsLoading}
                      error={itemsError}
                      onRetry={() => void loadItems()}
                    />
                  )}
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </main>
          <MobileTabBar
            currentScreen={studentScreen}
            onNavigate={(screen) => {
              if (screen === "report") navigateToReport()
              else setStudentScreen(screen)

              window.scrollTo({ top: 0, behavior: "smooth" })
            }}
          />
          <StudentFooter
            onNavigate={(screen) =>
              screen === "report"
                ? navigateToReport()
                : setStudentScreen(screen)
            }
          />
        </div>
      ) : (
        /* ADMIN PORTAL VIEW (Pillar 6) */

        <div className="app-theme flex min-h-screen flex-col bg-page lg:flex-row">
          <AdminSidebar
            currentScreen={adminScreen}
            onNavigate={(screen) => setAdminScreen(screen)}
            onBackToStudent={() => setCurrentView("student")}
            onLogout={handleLogout}
            user={currentUser}
            pendingClaimsCount={
              adminClaims.filter(
                (c) =>
                  c.status === "Submitted" ||
                  c.status === "Under Review" ||
                  c.status === "Proof Requested",
              ).length
            }
            overdueDisposalsCount={
              disposalRecords.filter((d) => d.status === "Overdue").length
            }
          />

          <div className="flex-1 flex flex-col min-w-0">
            <AdminHeader
              title={
                adminScreen === "overview"
                  ? "Overview"
                  : adminScreen === "queue"
                    ? "Claim verification"
                    : adminScreen === "item-reports"
                      ? "Item report verification"
                      : adminScreen === "vault"
                        ? "Vault and storage"
                        : adminScreen === "disposal"
                          ? "Disposal Schedule"
                          : adminScreen === "audit"
                            ? "Audit Logs"
                            : "Recovery Analytics"
              }
              subtitle="Campus item review and recovery"
              user={currentUser}
              onOpenSearch={() => setSearchModalOpen(true)}
            />

            <main className="min-w-0 flex-1 overflow-y-auto">
              {adminScreen === "overview" && (
                <AdminOverview
                  claims={adminClaims}
                  items={items}
                  disposalRecords={disposalRecords}
                  user={currentUser}
                  onNavigateToAudit={() => setAdminScreen("audit")}
                  onNavigateToQueue={() => setAdminScreen("queue")}
                  onNavigateToVault={() => setAdminScreen("vault")}
                  onNavigateToDisposal={() => setAdminScreen("disposal")}
                />
              )}

              {adminScreen === "queue" && (
                <VerificationQueue
                  claims={adminClaims}
                  loading={adminClaimsLoading}
                  error={adminClaimsError}
                  onRetry={() => void loadAdminClaims()}
                  onUpdateClaimDecision={handleUpdateClaimDecision}
                />
              )}

              {adminScreen === "item-reports" && (
                <ItemReportsQueue
                  reports={adminItemReports}
                  loading={adminItemReportsLoading}
                  error={adminItemReportsError}
                  onRetry={() => void loadAdminItemReports()}
                  onDecision={handleUpdateItemReportVerification}
                />
              )}

              {adminScreen === "vault" && (
                <VaultManagement
                  vaultRecords={vaultRecords}
                  items={items}
                  loading={vaultLoading}
                  error={vaultError}
                  onRetry={loadVaultData}
                  onLoadApprovedClaim={handleLoadApprovedClaim}
                  onAssignStorage={handleAssignStorage}
                  onCompleteCheckout={handleCompleteCheckout}
                />
              )}

              {adminScreen === "disposal" && (
                <DisposalSchedule
                  disposalRecords={disposalRecords}
                  loading={disposalLoading}
                  error={disposalError}
                  onRetry={() => void loadDisposalSchedule()}
                  onExecuteDisposal={async (itemId, method) => {
                    await handleExecuteDisposal(itemId, method)
                  }}
                />
              )}

              {adminScreen === "audit" && (
                <AuditLogs
                  user={currentUser}
                  refreshToken={auditRefreshToken}
                />
              )}

              {adminScreen === "analytics" && (
                <RecoveryAnalytics user={currentUser} />
              )}
            </main>
          </div>
        </div>
      )}

      {/* Global Modals */}
      <ItemDetailModal
        item={detailItem}
        isOpen={!!detailItem}
        onClose={() => setDetailItem(null)}
        onClaimItem={(item) => {
          setDetailItem(null)

          setClaimTargetItem(item)
        }}
      />

      <ClaimModal
        item={claimTargetItem}
        isOpen={!!claimTargetItem}
        onClose={() => setClaimTargetItem(null)}
        user={currentUser}
        onSubmitClaim={handleSubmitClaim}
      />

      <GlobalSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        items={items}
        onSelectItem={(item) => setDetailItem(item)}
      />
    </div>
  )
}
