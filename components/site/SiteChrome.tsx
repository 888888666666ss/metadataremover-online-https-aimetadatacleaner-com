"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { SiteConfig } from "@/lib/site-config";
import { AccountArea } from "@/components/AccountArea";
import { SiteEvents } from "@/components/SiteEvents";
export function SiteHeader({config,currentPath}:{config:SiteConfig;currentPath?:string}) {
 const [open,setOpen]=useState(false); const path=usePathname()||currentPath||"/";
 return <><SiteEvents/><a className="ss-skip" href="#main">Skip to content</a><header className="site-header"><Link className="brand" href="/">{config.brandLogo?<img className="brand-logo" src={config.brandLogo} alt="MetadataRemover.Online"/>:config.brandName}</Link><button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={()=>setOpen(!open)}>Menu</button><nav id="site-nav" className={open?"site-nav open":"site-nav"} aria-label="Main navigation">{config.nav.map(x=><Link key={x.href} href={x.href} aria-current={path===x.href?"page":undefined}>{x.label}</Link>)}</nav><div className="account-area"><AccountArea/></div>{open&&<div className="drawer-account"><AccountArea layout="list"/></div>}</header></>;
}
export function SiteFooter({config}:{config:SiteConfig}) {return <footer className="site-footer"><div className="footer-groups">{config.footerGroups?.map(g=><section key={g.title}><h2>{g.title}</h2>{g.links.map(x=><Link key={x.href} href={x.href}>{x.label}</Link>)}</section>)}</div><p>{config.footerNote} <a href="https://shipsite.ai">Built with ShipSite</a></p></footer>;}
