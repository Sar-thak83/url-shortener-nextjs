'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Navbar from '@/components/Navbar'
import { Settings, TrendingUp, Link as LinkIcon, Eye, Clock } from 'lucide-react'
import { User, Url } from '@/types'

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [urls, setUrls] = useState<Url[]>([])
  const [loading, setLoading] = useState(true)
  const [customDomain, setCustomDomain] = useState('')
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    
    if (!token || !userData) {
      router.push('/')
      return
    }

    try {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      setCustomDomain(parsedUser.customDomain || '')
      fetchUrls()
    } catch {
      router.push('/')
    }
  }, [router])

  const fetchUrls = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/urls', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      const data = await response.json()
      if (data.success) {
        setUrls(data.urls)
      }
    } catch (error) {
      console.error('Failed to fetch URLs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  const updateCustomDomain = async () => {
    alert('Custom domain feature coming soon!')
  }

  const totalClicks = urls.reduce((sum, url) => sum + url.clicks, 0)
  const todayUrls = urls.filter(url => 
    new Date(url.createdAt).toDateString() === new Date().toDateString()
  ).length

  const topUrls = [...urls].sort((a, b) => b.clicks - a.clicks).slice(0, 5)

  if (loading) {
    return (
      <div className="min-h-svh">
        <div className="flex items-center justify-center min-h-screen">
          <div role="status" className="text-center">
            <div className="motion-safe:animate-spin rounded-full h-8 w-8 border-2 border-border border-t-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-svh">
      <Navbar user={user} onLogin={() => {}} onLogout={handleLogout} />
      
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-8">
          <h1 className="mb-2 text-4xl font-semibold tracking-tight sm:text-5xl">Dashboard</h1>
          <p className="text-muted-foreground">Manage your shortened URLs and view analytics</p>
        </div>

        <dl className="mb-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-4">
          {[
            { label: 'Total links', value: urls.length },
            { label: 'Total clicks', value: totalClicks },
            { label: 'Links today', value: todayUrls },
            { label: 'Average clicks', value: urls.length ? Math.round(totalClicks / urls.length) : 0 },
          ].map(({ label, value }) => (
            <div key={label} className="bg-card p-4 sm:p-6">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          {/* Settings */}
          <div className="min-w-0 lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="w-5 h-5" />
                  <span>Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label htmlFor="custom-domain" className="mb-2 block text-sm font-medium">Custom domain</label>
                  <div className="flex space-x-2">
                    <Input
                      id="custom-domain"
                      className="h-11 min-w-0"
                      placeholder="yourdomain.com"
                      value={customDomain}
                      onChange={(e) => setCustomDomain(e.target.value)}
                    />
                    <Button onClick={updateCustomDomain} className="h-11">
                      Update
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Use your own domain for branded short links
                  </p>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Account Info</h4>
                  <p className="break-all text-sm text-muted-foreground">{user?.email}</p>
                  <p className="text-sm text-muted-foreground">
                    Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Performing URLs */}
          <div className="min-w-0 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5" />
                  <span>Top Performing URLs</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topUrls.length > 0 ? (
                  <div className="space-y-4">
                    {topUrls.map((url, index) => {
                      const domain = url.customDomain || window.location.host
                      const shortUrl = `${window.location.protocol}//${domain}/${url.shortCode}`
                      
                      return (
                        <div key={url._id} className="flex items-center justify-between gap-3 p-4 bg-muted rounded-lg">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="inline-flex items-center justify-center w-6 h-6 bg-accent text-primary text-sm font-medium rounded-full">
                                {index + 1}
                              </span>
                              <a 
                                href={shortUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-w-0 font-medium text-primary hover:underline truncate"
                              >
                                {shortUrl}
                              </a>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">
                              {url.originalUrl}
                            </p>
                          </div>
                          <div className="flex items-center space-x-4 text-sm">
                            <div className="text-center">
                              <p className="font-medium text-foreground">{url.clicks}</p>
                              <p className="text-muted-foreground">clicks</p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No URLs created yet</p>
                    <p className="text-sm text-muted-foreground">Start shortening URLs to see analytics</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Activity */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Recent Activity</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {urls.slice(0, 10).map((url) => {
              const domain = url.customDomain || window.location.host
              const shortUrl = `${window.location.protocol}//${domain}/${url.shortCode}`
              
              return (
                <div key={url._id} className="flex items-center justify-between gap-3 py-3 border-b border-border last:border-b-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <div className="min-w-0">
                        <p className="font-medium text-primary truncate">
                          {shortUrl}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">
                          {url.originalUrl}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center flex-wrap justify-end gap-x-4 text-right text-sm text-muted-foreground">
                    <span>{url.clicks} clicks</span>
                    <span>{new Date(url.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              )
            })}
            
            {urls.length === 0 && (
              <div className="text-center py-8">
                <LinkIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No recent activity</p>
                <Button onClick={() => router.push('/')} className="mt-4">
                  Create Your First Short URL
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}