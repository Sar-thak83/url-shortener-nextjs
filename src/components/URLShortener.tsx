import Chain from './Chain'
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Card, CardHeader, CardTitle, CardContent } from './ui/card'
import { 
  Copy, 
  ExternalLink, 
  QrCode, 
  Calendar, 
  BarChart3, 
  Trash2,
  ArrowRight,
  Check,
  Link as LinkIcon,
  Clock
} from 'lucide-react'
import { User, Url } from '@/types'
import QRCode from 'qrcode'

interface URLShortenerProps {
  user: User | null
}

export default function URLShortener({ user }: URLShortenerProps) {
  const [originalUrl, setOriginalUrl] = useState('')
  const [customShortCode, setCustomShortCode] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [loading, setLoading] = useState(false)
  const [urls, setUrls] = useState<Url[]>([])
  const [shortenedUrl, setShortenedUrl] = useState('')
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [showQR, setShowQR] = useState(false)
  const [error, setError] = useState('')
  const [destination, setDestination] = useState('')
  const [copied, setCopied] = useState('')
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(''), 2200)
    return () => clearTimeout(timer)
  }, [copied])
  const [copyStatus, setCopyStatus] = useState('')

  const fetchUrls = React.useCallback(async () => {
    if (!user) return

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
    }
  }, [user])

  useEffect(() => {
    if (user) {
      fetchUrls()
    }
  }, [user, fetchUrls])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setShortenedUrl('')
    setQrCodeUrl('')
    setError('')
    setCopyStatus('')

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/urls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        body: JSON.stringify({
          originalUrl,
          customShortCode: customShortCode || undefined,
          expiresAt: expiresAt || undefined,
        }),
      })

      const data = await response.json()

      if (data.success) {
        const domain = data.url.customDomain || window.location.host
        const shortUrl = `${window.location.protocol}//${domain}/${data.url.shortCode}`
        setDestination(originalUrl)
        setShortenedUrl(shortUrl)
        
        // Generate QR code
        const qrCode = await QRCode.toDataURL(shortUrl)
        setQrCodeUrl(qrCode)
        
        // Reset form
        setOriginalUrl('')
        setCustomShortCode('')
        setExpiresAt('')
        
        // Refresh URLs list
        if (user) {
          fetchUrls()
        }
      } else {
        setError(data.message || 'Could not shorten this URL.')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(text)
      setCopyStatus('Link copied to clipboard.')
    } catch {
      setCopyStatus('Could not copy the link. Select and copy it manually.')
    }
  }

  const deleteUrl = async (id: string) => {
    if (!confirm('Are you sure you want to delete this URL?')) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/urls/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      if (data.success) {
        fetchUrls()
      } else {
        alert(data.message)
      }
    } catch {
      alert('Failed to delete URL')
    }
  }

  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString()
  }

  return (
    <div className="space-y-8">
      <header className="shortener-intro text-center" data-ready={Boolean(shortenedUrl)}>
        <Chain />
        <h1 className="hero-title">Make it a <span>short link.</span></h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Turn any long URL into a short link that’s easy to share.
        </p>
      </header>

      <Card className="shortener-panel gap-0 py-0">
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-3">
            <label htmlFor="original-url" className="block text-left text-sm font-semibold">Destination URL</label>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="relative min-w-0">
                <LinkIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="original-url"
                  type="url"
                  autoComplete="url"
                  placeholder="https://example.com/page"
                  value={originalUrl}
                  onChange={(e) => setOriginalUrl(e.target.value)}
                  required
                  className="h-13 pl-11 md:text-base"
                />
              </div>

              <Button type="submit" disabled={loading} className="h-13 text-base sm:min-w-44">
                {loading && <span aria-hidden className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />}
                {loading ? 'Shortening…' : 'Shorten link'}
                {!loading && <ArrowRight aria-hidden="true" />}
              </Button>
            </div>

            {user && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="custom-code" className="text-sm font-medium">Custom Short Code (Optional)</label>
                  <Input
                    id="custom-code"
                    type="text"
                    placeholder="my-custom-link"
                    value={customShortCode}
                    onChange={(e) => setCustomShortCode(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="expires-at" className="text-sm font-medium">Expires At (Optional)</label>
                  <Input
                    id="expires-at"
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                  />
                </div>
              </div>
            )}

            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </form>

          <span role="status" className="sr-only">{shortenedUrl && 'Your short link is ready.'}</span>
          {/* Result */}
          {shortenedUrl && (
            <div className="link-result mt-5 border-t pt-5">
              <h3 className="font-semibold mb-3 flex items-center">
                <Check aria-hidden="true" className="mr-2 size-4 text-primary" />
                Your short link is ready
              </h3>
              <div className="flex items-center space-x-2 mb-4">
                <div className="morph-url">
                  <span aria-hidden="true">{destination}</span>
                  <Input aria-label="Short link" value={shortenedUrl} readOnly className="h-11 font-medium text-primary" />
                </div>
                <Button
                  onClick={() => copyToClipboard(shortenedUrl)}
                  aria-label="Copy short link"
                  className="size-11"
                  variant="outline"
                  size="icon"
                >
                  {copied === shortenedUrl ? <Check className="copy-check" /> : <Copy />}
                </Button>
                <Button
                  onClick={() => window.open(shortenedUrl, '_blank', 'noopener,noreferrer')}
                  aria-label="Open short link"
                  className="size-11"
                  variant="outline"
                  size="icon"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => setShowQR(!showQR)}
                  aria-label="QR code"
                  aria-expanded={showQR}
                  className="size-11"
                  variant="outline"
                  size="icon"
                >
                  <QrCode className="w-4 h-4" />
                </Button>
              </div>
              {showQR && qrCodeUrl && (
                <div className="text-center">
                  <Image
                    src={qrCodeUrl}
                    alt="QR Code"
                    width={200}
                    height={200}
                    className="mx-auto"
                  />
                </div>
              )}
            </div>
          )}
          <p role="status" className={copyStatus ? 'mt-3 text-sm text-muted-foreground' : 'sr-only'}>{copyStatus}</p>
        </CardContent>
      </Card>

      {/* URLs List */}
      {user && urls.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-6 h-6 text-primary" />
              <span>Your URLs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {urls.map((url) => {
                const domain = url.customDomain || window.location.host
                const shortUrl = `${window.location.protocol}//${domain}/${url.shortCode}`
                
                return (
                  <div key={url._id} className="border rounded-lg p-4 hover:bg-muted transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <a 
                            href={shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary hover:underline truncate"
                          >
                            {shortUrl}
                          </a>
                          <Button
                            onClick={() => copyToClipboard(shortUrl)}
                            variant="ghost"
                            size="icon"
                            aria-label="Copy short link"
                            className="size-11"
                          >
                            {copied === shortUrl ? <Check className="copy-check" /> : <Copy />}
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground truncate mb-2">
                          {url.originalUrl}
                        </p>
                        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center">
                            <BarChart3 className="w-3 h-3 mr-1" />
                            {url.clicks} clicks
                          </span>
                          <span className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {formatDate(url.createdAt)}
                          </span>
                          {url.expiresAt && (
                            <span className="flex items-center text-orange-500">
                              <Clock className="w-3 h-3 mr-1" />
                              Expires: {formatDate(url.expiresAt)}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button
                        onClick={() => deleteUrl(url._id)}
                        variant="ghost"
                        size="icon"
                        aria-label="Delete short link"
                        className="size-11 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}