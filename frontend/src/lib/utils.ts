import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function validateUrl(url: string): boolean {
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`)
    // Must only contain domain (no paths)
    return urlObj.pathname === '/' || urlObj.pathname === ''
  } catch {
    return false
  }
}

export function formatUrl(url: string): string {
  // Remove protocol and trailing slashes, keep only domain
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

/**
 * Normalizes a URL to extract just the domain name for use as a key.
 * Preserves important subdomains (e.g., aws.amazon.com vs amazon.com)
 * but removes protocols, paths, query parameters, and fragments.
 * 
 * Examples:
 * - "https://google.com/search" -> "google.com"
 * - "aws.amazon.com" -> "aws.amazon.com"  
 * - "www.github.com" -> "github.com" (removes www)
 * - "mail.google.com" -> "mail.google.com" (preserves mail subdomain)
 * - "api.stripe.com" -> "api.stripe.com" (preserves api subdomain)
 */
export function normalizeCompanyUrl(url: string): string {
  try {
    // Ensure URL has a protocol for parsing
    const urlToParse = url.startsWith('http') ? url : `https://${url}`
    const urlObj = new URL(urlToParse)
    
    let hostname = urlObj.hostname.toLowerCase()
    
    // Remove 'www.' prefix as it's typically not meaningful for company identification
    // but preserve other subdomains as they often represent different services/companies
    if (hostname.startsWith('www.')) {
      hostname = hostname.substring(4)
    }
    
    return hostname
  } catch {
    // Fallback: basic string cleanup if URL parsing fails
    let cleaned = url.toLowerCase()
    
    // Remove common protocols
    cleaned = cleaned.replace(/^https?:\/\//, '')
    
    // Remove www. prefix
    if (cleaned.startsWith('www.')) {
      cleaned = cleaned.substring(4)
    }
    
    // Remove trailing slash and everything after the domain
    cleaned = cleaned.split('/')[0]
    cleaned = cleaned.split('?')[0]
    cleaned = cleaned.split('#')[0]
    
    return cleaned
  }
}

export function softmax(values: number[]): number[] {
  if (values.length === 0) return []
  
  // Handle case where all values are 0
  if (values.every(v => v === 0)) {
    return values.map(() => 1 / values.length)
  }
  
  // Find the maximum value for numerical stability
  const max = Math.max(...values)
  
  // Calculate exponentials
  const exponentials = values.map(value => Math.exp(value - max))
  
  // Calculate sum of exponentials
  const sum = exponentials.reduce((acc, exp) => acc + exp, 0)
  
  // Return normalized probabilities
  return exponentials.map(exp => exp / sum)
}