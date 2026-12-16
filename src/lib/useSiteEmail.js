"use client";
import { useEffect, useState } from "react";
import { client } from "@/sanity/lib/sanity";
import { DEFAULT_CONTACT_EMAIL, SITE_EMAIL_QUERY, cleanEmail } from "./contactEmail";

// One fetch per page load, shared by every component that shows the site email.
let pending = null;

export default function useSiteEmail() {
  const [email, setEmail] = useState(DEFAULT_CONTACT_EMAIL);
  useEffect(() => {
    let live = true;
    pending ??= client.fetch(SITE_EMAIL_QUERY).then(cleanEmail, () => DEFAULT_CONTACT_EMAIL);
    pending.then((v) => { if (live) setEmail(v); });
    return () => { live = false; };
  }, []);
  return email;
}
