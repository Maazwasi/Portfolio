"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) { return <div className="shell empty" role="alert"><h1>Projects could not be loaded.</h1><p>Please try again.</p><button className="button" onClick={reset}>Retry</button></div>; }
