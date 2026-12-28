import { createFileRoute } from '@tanstack/solid-router'
import { Match, Show, Switch, createSignal, onCleanup, onMount } from 'solid-js'
import {
  AdminAuthGate,
  AdminShell,
  CampaignCmsView,
  DisbursementsView,
  DonationsView,
  OverviewView,
  SettingsView,
  type AdminTabId,
} from '~/features/admin'
import {
  getSiteSettings,
  isDemoAdminAuthenticated,
  listCampaigns,
  listDisbursements,
  listDonations,
  signInDemoAdmin,
  signOutDemoAdmin,
  subscribeCmsUpdates,
} from '~/features/admin/services/localCmsStore'
import type { Campaign, Disbursement, Donation, SiteSettings } from '~/types/database'

export const Route = createFileRoute('/admin/')({
  component: AdminDashboardPage,
})

function AdminDashboardPage() {
  const [authenticated, setAuthenticated] = createSignal(false)
  const [activeTab, setActiveTab] = createSignal<AdminTabId>('campaigns')

  const [campaigns, setCampaigns] = createSignal<Campaign[]>([])
  const [donations, setDonations] = createSignal<Donation[]>([])
  const [disbursements, setDisbursements] = createSignal<Disbursement[]>([])
  const [settings, setSettings] = createSignal<SiteSettings>(getSiteSettings())

  const refreshAll = () => {
    setCampaigns(listCampaigns())
    setDonations(listDonations())
    setDisbursements(listDisbursements())
    setSettings(getSiteSettings())
  }

  onMount(() => {
    setAuthenticated(isDemoAdminAuthenticated())
    refreshAll()
    const unsubscribe = subscribeCmsUpdates(refreshAll)
    onCleanup(unsubscribe)
  })

  const handleSignIn = () => {
    signInDemoAdmin()
    setAuthenticated(true)
    refreshAll()
  }

  const handleSignOut = () => {
    signOutDemoAdmin()
    setAuthenticated(false)
  }

  return (
    <Show
      when={authenticated()}
      fallback={<AdminAuthGate onAuthenticated={handleSignIn} />}
    >
      <AdminShell
        activeTab={activeTab()}
        onSelectTab={setActiveTab}
        onSignOut={handleSignOut}
      >
        <Switch>
          <Match when={activeTab() === 'campaigns'}>
            <CampaignCmsView campaigns={campaigns()} onDataChanged={refreshAll} />
          </Match>
          <Match when={activeTab() === 'overview'}>
            <OverviewView
              campaigns={campaigns()}
              donations={donations()}
              disbursements={disbursements()}
              onNavigateTab={setActiveTab}
            />
          </Match>
          <Match when={activeTab() === 'donations'}>
            <DonationsView
              campaigns={campaigns()}
              donations={donations()}
              onDataChanged={refreshAll}
            />
          </Match>
          <Match when={activeTab() === 'disbursements'}>
            <DisbursementsView
              campaigns={campaigns()}
              disbursements={disbursements()}
              onDataChanged={refreshAll}
            />
          </Match>
          <Match when={activeTab() === 'settings'}>
            <SettingsView settings={settings()} onDataChanged={refreshAll} />
          </Match>
        </Switch>
      </AdminShell>
    </Show>
  )
}
