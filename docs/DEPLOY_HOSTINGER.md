# Putting the site live on Hostinger

This guide takes the site from your computer to a Hostinger server at streamdgroup.com. Expect about an hour the first time, most of it waiting for DNS.

The scripts are in the `deploy/` folder:

| Script | Where it runs | What it does |
| --- | --- | --- |
| `setup-server.sh` | server, as root, once | Installs Node.js 26, PostgreSQL, Nginx and the firewall, creates the database and the settings file, schedules backups |
| `set-domain.sh` | server, as root | Points the site at its web address(es) and turns on HTTPS. `--preview` keeps a preview address out of search engines |
| `deploy.sh` | your computer | Checks the code, uploads it, builds on the server and switches over. `--seed` the first time, `--rollback` to go back |
| `release.sh` | server (called by `deploy.sh`) | The build-and-switch step |
| `backup.sh` | server, daily at 03:15 | Database every day (kept 14 days), uploads every Sunday (kept 4 weeks) |
| `pull-backups.sh` | your computer | Copies the server's backups into `./backups` |

## 1. Choose the plan

**Use a Hostinger VPS (KVM) plan.** KVM 2 (2 vCPU, 8 GB memory, 100 GB disk) is the recommended size. KVM 1 (1 vCPU, 4 GB) also works for this site, with slower builds. The largest single process during a build used 1.7 GB of memory in testing, and the setup adds 2 GB of swap as a safety margin.

Hostinger's Web and Cloud hosting plans can run Node.js apps, but they don't suit this site:

- Their own database is MySQL, and Payload needs PostgreSQL. You would have to rent a database elsewhere.
- On a VPS, the site, the database and the uploaded files all sit on one server, set up the way the site was tested.

**Location.** Hostinger lists no data centre in the UAE or the Middle East. Pick the nearest location the checkout offers. The site's content, and the names and emails people send through the contact form, will be stored in that country. Check with the client that this is acceptable.

**Price.** The first term is discounted and renewal costs more. Check Hostinger's price page before buying. Weekly automatic backups are included; this setup adds daily database backups of its own.

## 2. Create the server

1. If you have no SSH key on your Mac, make one: `ssh-keygen -t ed25519` (press Enter at each question). Your public key is in `~/.ssh/id_ed25519.pub`.
2. In hPanel, set up the VPS:
   - **Operating system:** plain **Ubuntu 24.04**, without a control panel or application.
   - **Location:** as above.
   - **Root password:** a strong one, kept in your password manager.
   - **SSH key:** paste the contents of `~/.ssh/id_ed25519.pub`.
3. Note the server's IP address from hPanel. Below it is written `SERVER_IP`.

## 3. Prepare the server (once)

From the project folder on your Mac, run the two commands below. Give the address the site will use. To show the owner a preview before replacing the old site, use a preview address with `--preview` instead, such as `setup-server.sh --preview new.streamdgroup.com` (see section 7).

```bash
scp -r deploy root@SERVER_IP:/root/stream-holding-deploy
```

```bash
ssh -t root@SERVER_IP "bash /root/stream-holding-deploy/setup-server.sh streamdgroup.com www.streamdgroup.com"
```

It takes about five minutes and prints each step. (To copy the folder again later, delete the old copy first with `ssh root@SERVER_IP rm -rf /root/stream-holding-deploy`, or `scp` puts the new one inside it.) When it finishes:

- the server has Node.js 26, PostgreSQL and Nginx;
- a `stream` user runs and deploys the site;
- an empty database exists;
- a settings file with new random secrets is at `/var/www/stream-holding/shared/.env`;
- the firewall allows only SSH, HTTP and HTTPS;
- backups run daily, and security updates install automatically.

You can run it again safely; it skips what is already done.

## 4. Fill in the settings

```bash
ssh -t stream@SERVER_IP "nano /var/www/stream-holding/shared/.env"
```

Fill in:

- **`SEED_OWNER_EMAIL` and `SEED_OWNER_PASSWORD`:** the owner's admin account. Use the owner's real email and a strong password; the first deploy creates the account from them.
- **Email for contact form alerts and password resets:** set up a sending service first; see section 8. Until then, leave `SMTP_HOST` empty. The site works fully, every message still arrives in the admin portal's inbox, and the alert emails are written to the log instead of being sent.
- **Where alerts go:** set in the admin portal under Site settings (it starts as info@streamdgroup.com). `CONTACT_ALERT_EMAIL` is only a fallback.

Save with Ctrl-O, Enter, then Ctrl-X.

## 5. First deploy

From the project folder on your Mac:

```bash
SSH_TARGET=stream@SERVER_IP ./deploy/deploy.sh --seed
```

The script:

1. Checks the code: type check, lint and tests.
2. Uploads it (about 6 MB; your local database, uploads and `.env` stay on your Mac).
3. On the server, installs packages, sets up the database structure and loads the content: pages, offices, companies, logos and photos.
4. Builds the site, starts it and checks that it answers.

Then remove the two `SEED_` lines from the settings file (as in step 4). The account already exists, so they are no longer needed.

Open `http://SERVER_IP` to see the site. The admin portal only works on the real address over HTTPS, after the next step.

## 6. Point the domain and turn on HTTPS

Where things are today, from the domain's public records (checked 18 December 2026):

| What | Where |
| --- | --- |
| Domain registration | Launchpad.com (paid until January 2031) |
| DNS records | SiteGround (name servers `ns1.siteground.net`, `ns2.siteground.net`) |
| Current WordPress site | WP Engine |
| Company email | Microsoft 365 |

So the change is made in SiteGround's DNS zone for streamdgroup.com, by whoever has that login.

1. A day before, lower the TTL of the `@` and `www` records to 300 seconds, so the switch is quick.
2. Change the **A records** for `@` and `www` (both are A records today) to `SERVER_IP`. Leave every other record alone. The MX record, the `autodiscover` record and the TXT (SPF) records keep the company's Microsoft 365 email working.
3. Wait until the domain shows the new address. On your Mac, `dig +short streamdgroup.com` should print `SERVER_IP`.
4. Turn on HTTPS. Let's Encrypt asks for an email address for renewal notices and for you to accept its terms:

   ```bash
   ssh -t root@SERVER_IP "bash /var/www/stream-holding/current/deploy/set-domain.sh streamdgroup.com www.streamdgroup.com"
   ```

   (Every release carries its own copy of the deploy scripts, so this is always the latest one.)

5. Open https://streamdgroup.com and sign in at https://streamdgroup.com/admin with the owner account. Then:
   - publish a small change to the hero;
   - upload a photo;
   - send a message through the contact form, and check that the alert email arrives.

Certificates renew automatically. Visitors to `www.streamdgroup.com` are sent to `streamdgroup.com`. The old WordPress addresses `/about/`, `/portfolio/` and `/contact/` keep working.

**After go-live:** once the new site has run well for a week or two, the WP Engine plan can be cancelled. Keep the SiteGround DNS zone. If it ever has to move, copy every record to the new DNS host first, or the website and the company email both stop working.

## 7. Optional: a preview address first

To let the owner try the hosted site before it replaces the current one, run it first at a preview address such as `new.streamdgroup.com`.

The preview is kept out of search engines. Its HTTPS certificate is listed in public certificate logs, which search engines read, so they could otherwise find and index an unfinished copy. With `--preview`:

- `robots.txt` asks them to stay away;
- every page carries a "noindex" tag;
- every file is sent with the same instruction.

Going live without `--preview` lets them back in.

1. **Prepare the server** (section 3) with the preview address:

   ```bash
   ssh -t root@SERVER_IP "bash /root/stream-holding-deploy/setup-server.sh --preview new.streamdgroup.com"
   ```

2. **Fill in the settings and deploy** with `--seed` (sections 4 and 5).
3. **Turn on HTTPS for the preview.** At SiteGround, add an A record for `new` pointing to `SERVER_IP`. Then run:

   ```bash
   ssh -t root@SERVER_IP "bash /var/www/stream-holding/current/deploy/set-domain.sh --preview new.streamdgroup.com"
   ```

   The owner can now use https://new.streamdgroup.com and its admin portal. Anything he changes is kept when the site goes live.
4. **Go live** when he approves:
   1. At SiteGround, point the `@` and `www` A records to `SERVER_IP` (section 6).
   2. Run the same script with the main addresses and without `--preview`:

      ```bash
      ssh -t root@SERVER_IP "bash /var/www/stream-holding/current/deploy/set-domain.sh streamdgroup.com www.streamdgroup.com"
      ```

   3. Deploy once more from your Mac, because the address and the search setting are built into the site:

      ```bash
      SSH_TARGET=stream@SERVER_IP ./deploy/deploy.sh
      ```

   4. Clean up the preview: delete the `new` record at SiteGround, and its certificate (the script prints the command, `certbot delete --cert-name new.streamdgroup.com`).
   5. Open https://streamdgroup.com/robots.txt. It should allow search engines and list the sitemap.

## 8. Sending email (contact alerts and password resets)

The company's email is on Microsoft 365, and that shapes how the site should send mail:

- **Only Microsoft may send as @streamdgroup.com.** The domain's SPF record is `v=spf1 include:spf.protection.outlook.com -all`. Mail sent through any other server, Hostinger's included, fails that check and tends to land in Junk.
- **Mailbox passwords are being switched off for app sending.** Microsoft turns off password sign-in for sending through `smtp.office365.com` by default at the end of December 2026. Putting a mailbox password in the settings file would stop working.

**The site sends through [Resend](https://resend.com).** It is a service for exactly this kind of email, and:

- **Free plan:** 100 emails a day, with no sender branding. That is far more than a contact form needs. Check [resend.com/pricing](https://resend.com/pricing), as limits can change.
- **DNS:** its records go on their own names (`send` and `resend._domainkey`), so the existing SPF record and the Microsoft 365 email records stay exactly as they are.

Allow about 20 minutes, plus waiting for DNS.

1. **Create a Resend account.** Use an address the company or your agency will keep long-term, not a personal one.
2. **Add the domain.** In Resend, open Domains, choose Add domain, and enter `streamdgroup.com`. If it asks for a region, pick the one nearest the UAE.
3. **Add Resend's records in SiteGround's DNS zone for streamdgroup.com.** Resend shows three records. Copy each value exactly as Resend shows it, with no extra quotes or spaces.

   | Type | Name | Value |
   | --- | --- | --- |
   | MX | `send` | the mail server Resend shows (priority 10) |
   | TXT | `send` | `v=spf1 include:amazonses.com ~all` (as Resend shows it) |
   | TXT | `resend._domainkey` | the long key Resend shows |

   In the Name field, enter just `send` or `resend._domainkey`, without `.streamdgroup.com`; SiteGround adds the domain itself.
4. **Verify.** Back in Resend, press Verify and wait until the domain shows Verified. This is usually minutes, but can take up to 72 hours.
5. **Create the key.** In Resend, open API Keys and choose Create API key. Give it **Sending access** only, for the domain `streamdgroup.com`. Copy the key: it is shown once.
6. **Put the details in the server's settings file** (section 4):

   ```
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=465
   SMTP_USER=resend
   SMTP_PASS=<the API key>
   EMAIL_FROM=no-reply@streamdgroup.com
   ```

7. **Restart the site, then send a test email:**

   ```bash
   ssh stream@SERVER_IP sudo systemctl restart stream-holding
   ```

   ```bash
   ssh stream@SERVER_IP "cd /var/www/stream-holding/current && npm run email:test -- info@streamdgroup.com"
   ```

   It prints either "Sent to ..." or the reason it could not send.
8. **Check it arrived.** Look in info@streamdgroup.com, and its Junk folder the first time; if it is there, mark it "Not junk". Then send a message through the website's contact form, and check that the alert arrives.

The site refuses to send email over an unencrypted connection, so the API key and the messages are never sent in the clear.

**Alternatives.** Postmark (paid, from $15 a month) works the same way: change the four `SMTP_` lines. Sending through Microsoft 365 itself needs the company's Microsoft 365 administrator to register an app, plus a change to the site's code.

## Everyday tasks

| Task | Command (on your Mac, in the project folder) |
| --- | --- |
| Put a new version live | `SSH_TARGET=stream@SERVER_IP ./deploy/deploy.sh` |
| Go back to the previous version | `SSH_TARGET=stream@SERVER_IP ./deploy/deploy.sh --rollback` |
| Follow the site's logs | `ssh -t stream@SERVER_IP journalctl -u stream-holding -f` |
| Restart the site (after editing the settings file) | `ssh stream@SERVER_IP sudo systemctl restart stream-holding` |
| Send a test email | `ssh stream@SERVER_IP "cd /var/www/stream-holding/current && npm run email:test -- you@example.com"` |
| Copy the backups to your Mac | `SSH_TARGET=stream@SERVER_IP ./deploy/pull-backups.sh` |

**How deploys work.** Each deploy is built in its own folder under `/var/www/stream-holding/releases`, while the live site keeps running. Only when the build succeeds does the site switch over. If the new version does not answer within 90 seconds, the previous one goes straight back. The last three versions are kept for rollback. Uploads and the settings file live in `/var/www/stream-holding/shared` and are never touched by a deploy.

A rollback does not undo database changes. These only ever add to the database, so an older version still works with it.

**Changing the settings file.** Email settings take effect after a restart. A change to `NEXT_PUBLIC_SERVER_URL` needs a deploy, because the address is built into the site.

**Server upkeep.** Security updates install by themselves. When hPanel or the login message says a restart is needed, restart the VPS from hPanel at a quiet time. The site, the database and Nginx all start again on their own.

## Backups and restoring

- **Daily, on the server:** `/var/backups/stream-holding` holds a database dump every night (14 days kept) and an archive of the uploads every Sunday (4 weeks kept).
- **Weekly, by Hostinger:** a backup of the whole server, restorable from hPanel. Restoring replaces the whole server.
- **Off the server:** run `pull-backups.sh` regularly (monthly at least), so a copy exists away from Hostinger.

To restore the database from a dump, on the server as the `stream` user:

```bash
pg_restore --clean --if-exists --no-owner -d stream_holding /var/backups/stream-holding/db-2027-01-15.dump
```

To restore the uploads:

```bash
tar -C /var/www/stream-holding/shared -xzf /var/backups/stream-holding/media-2027-01-10.tar.gz
```

Restart the site afterwards. To refresh the cached pages, publish any small change in the admin portal.

For mistakes in content, a backup is not needed: every page and list item keeps its last 50 versions in the admin portal.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| `deploy.sh` stops at "Checking the code" | A type, lint or test error on your Mac. Fix it, or deploy anyway with `SKIP_CHECKS=1` |
| "The site did not answer within 90 seconds" | The previous version is back live. Read the logs to see why the new one failed |
| "502 Bad Gateway" in the browser | The site is not running. Check the logs, then restart it |
| You can't stay signed in to the admin portal | You are on a different address than `NEXT_PUBLIC_SERVER_URL`, or on http. Use exactly `https://streamdgroup.com/admin` |
| No alert emails, or they land in Junk | Run the test in section 8, step 7: it prints the reason. Check that Resend shows the domain as Verified and that `EMAIL_FROM` ends in `@streamdgroup.com`. In the logs, look for "Could not send the contact form alert" |
| `set-domain.sh` says the address points elsewhere | DNS has not updated yet; wait and retry. If the DNS goes through Cloudflare's proxy, run it with `SKIP_DNS_CHECK=1` |
| A video upload fails | Files are limited to 60 MB. Compress the video (10 to 20 seconds at 1080p is usually under 15 MB) |

## What has been tested

These were rehearsed on a Mac against PostgreSQL, using the same `release.sh`:

- a first deploy with the seed, then two more deploys, with old releases removed;
- a rollback;
- a new version that would not start, after which the previous one went back live automatically;
- the backup, and restoring it into an empty database;
- the upload rules: only the right files are sent.

The server-setup scripts (`setup-server.sh`, `set-domain.sh`) were written for Ubuntu 24.04 and checked with shellcheck, but have not yet run on a real Hostinger server. Watch their output on the first run.
