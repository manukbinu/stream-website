import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import type { SanitizedConfig } from 'payload'

import { policyFeatures } from '../globals/Privacy'

/**
 * Starter privacy policy, written from how this website actually works: what the contact form collects,
 * the server's request records, no visitor cookies or tracking, outside services. It is not legal advice:
 * the owner should have it checked, and set a retention period, before launch.
 */
export const PRIVACY_STARTER = `This policy explains what personal information the Stream Holding website collects, why we collect it, and what we do with it.

## Who we are

Stream Holding is a company based in Abu Dhabi, United Arab Emirates. Our address is Office #401-402, Silver Wave Building, Mina Street, Abu Dhabi Island, P.O. Box 30191, Abu Dhabi, UAE. For any question about this policy or your information, email [info@streamdgroup.com](mailto:info@streamdgroup.com).

## What we collect

**When you send us a message.** The contact form sends us the details you enter: your name, email address, phone number if you give one, the subject and your message.

**When you visit the website.** Our server keeps a technical record of each request, to keep the website secure and working. It includes your IP address, the page requested, the time and your browser type. These records are kept for about two weeks.

**Cookies.** The website sets no cookies for visitors and uses no advertising or analytics tracking. If you switch between the light and dark theme, your browser remembers your choice on your own device; it is not sent to us. Staff who sign in to manage the website receive a sign-in cookie.

## Why we use it

We use the details from the contact form only to reply to you and to deal with your enquiry. We do not sell your information, and we do not use it for marketing.

## Who handles it for us

- **Website hosting:** the company that runs our web server stores the website and the messages sent through it.
- **Email delivery:** a service that sends us an email when you use the contact form.
- **Company email:** our email provider holds those notifications and our replies.

These companies handle the information only on our behalf. Some of them store it outside the United Arab Emirates.

## How long we keep it

We keep contact form messages for as long as we need them to handle your enquiry and to keep a record of our correspondence, and then delete them.

## Your choices

You can ask what information we hold about you, and ask us to correct or delete it, by emailing [info@streamdgroup.com](mailto:info@streamdgroup.com).

## Changes to this policy

If we change this policy, we will update this page and the date at the top.
`

/** The starter text in the editor's format. */
export const privacyBody = async (config: SanitizedConfig) =>
  convertMarkdownToLexical({
    editorConfig: await editorConfigFactory.fromFeatures({ config, features: policyFeatures }),
    markdown: PRIVACY_STARTER,
  })
