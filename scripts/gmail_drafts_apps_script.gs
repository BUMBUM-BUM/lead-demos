/**
 * ArchAgent: Free Google Apps Script -> Gmail Drafts (synced to phone & desktop Gmail)
 * Reads outreach_ready leads with email from live Supabase, fetches each lead's email.html,
 * and creates READY HTML DRAFTS ONLY (does NOT send emails automatically!).
 *
 * Setup (2 minutes, 1 time):
 * 1. Go to https://script.google.com -> New project
 * 2. Paste this entire file and save
 * 3. Select function `createDraftsFromSupabase` -> click Run -> allow Gmail access
 * 4. Open Gmail (on phone or PC) -> Drafts folder -> review & tap Send!
 *
 * Optional: add a time-driven trigger (e.g. every hour) in Triggers menu.
 * Already-drafted lead_ids are stored in PropertiesService so no duplicates are created!
 */
const SUPABASE_URL = 'https://rnvzqoiperlqsgaegxed.supabase.co';
const SUPABASE_KEY = 'sb_publishable_rNqxk3eL9BgboKu7GIxi1g_plYVV5ap';
const PAGES_BASE = 'https://bumbum-bum.github.io/lead-demos/';

function createDraftsFromSupabase() {
  const props = PropertiesService.getScriptProperties();
  const draftedRaw = props.getProperty('DRAFTED_IDS') || '[]';
  const drafted = new Set(JSON.parse(draftedRaw));

  const query = SUPABASE_URL + '/rest/v1/leads?select=lead_id,business_name,email,email_html,message_tg,status&status=eq.outreach_ready&email=not.is.null';
  const res = UrlFetchApp.fetch(query, {
    method: 'get',
    headers: { apikey: SUPABASE_KEY },
    muteHttpExceptions: true
  });

  if (res.getResponseCode() !== 200) {
    Logger.log('Supabase error: ' + res.getResponseCode() + ' ' + res.getContentText());
    return;
  }

  const leads = JSON.parse(res.getContentText());
  let created = 0;

  leads.forEach(function (lead) {
    if (!lead.email || drafted.has(lead.lead_id)) return;

    const subject = 'Предложение по сайту для «' + lead.business_name + '» — Insight_Creators';
    const plainBody = (lead.message_tg || '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1: $2');
    let htmlBody = '';

    if (lead.email_html) {
      const cleanRel = String(lead.email_html).replace(/^\.\//, '');
      const htmlRes = UrlFetchApp.fetch(PAGES_BASE + cleanRel, { muteHttpExceptions: true });
      if (htmlRes.getResponseCode() === 200) {
        htmlBody = htmlRes.getContentText('UTF-8');
      }
    }

    const options = htmlBody ? { htmlBody: htmlBody } : {};
    GmailApp.createDraft(lead.email.trim(), subject, plainBody, options);
    drafted.add(lead.lead_id);
    created++;
    Logger.log('Draft created: ' + lead.lead_id + ' -> ' + lead.email);
  });

  props.setProperty('DRAFTED_IDS', JSON.stringify(Array.from(drafted)));
  Logger.log('Done. New drafts created: ' + created);
}

/** Run this if you ever want to reset duplicate protection */
function resetDraftedHistory() {
  PropertiesService.getScriptProperties().deleteProperty('DRAFTED_IDS');
  Logger.log('DRAFTED_IDS cleared');
}
