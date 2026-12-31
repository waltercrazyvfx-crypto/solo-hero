# Boss character animation production

User requirement (2026-12-31 12:45 HKT): "Boss fight 我唔想要slide show 形式, 我想是有角色動畫". Replace the 2×2 reference-image crop/slideshow animation with an actual animated character, continuing the previous request to strengthen the design and sync GitHub.

Approved existing user asset: `client/public/images/boss-reference.jpeg`, 1344×756, 2×2 contact sheet. Top-left is full idle armored purple demon lord with antlers, magenta chest sigil, gold-trimmed dark armor, gold broken halos, dark purple energy tendrils and floating debris. Preserve this character identity and design; no new original boss. The other three panels are reference-only action poses, not to appear as filmstrip frames in the game.

Target: small in-app Boss stage (~360px wide, 16:9) on a fixed portrait page. Generate an idle/combat-ready loop and a separate attack/recoil clip. Use `<video>` continuous playback, not image background-position frames. Attack button triggers attack clip (playbackRate ~1.35); otherwise idle loop. Defeated state uses dim/desaturated pause and smoke/particle overlays. Keep damage, HP, SP upgrades, text and existing UI unchanged. Respect reduced-motion by pausing video. No native audio (game silent loop, no generated audio to avoid autoplay problems); user did not request sound. Web performance: 720p clips, no audio, strip metadata, reduce bitrate, target each <=1MB for all clients; standalone build must inline local videos to remain offline.

Existing GitHub: https://github.com/waltercrazyvfx-crypto/solo-hero ; Pages https://waltercrazyvfx-crypto.github.io/solo-hero/ ; static root index redirects to solohero-standalone.html and preserves query/hash. Last push b0f1035. Complete server team API hosted on Manus, checkpoint saving does not publish (latest previous saved version not published).

## Outcome (12:46 HKT)

Two Seedance 2.5 requests (~578 credits each) were explicitly rejected by the user on the interactive cards. No upstream generation started and no credits were charged. Both tasks remain cancelled; do not retry automatically. No MP4 was produced or committed.

The shipped implementation uses a zero-video-generation-cost single-character GPU rig instead: `client/src/game/BossSpriteStage.tsx` continuously deforms the reference-idle character crop with a shader (breathing, head sway, living tendrils, chest sigil pulse), then an attack envelope with anticipation, chest blast, gold/violet shock rings, and recovery. Only `/images/boss-idle-reference.webp` is loaded; the original 2×2 contact sheet is never shown as frames. The canvas is only 360×202 CSS pixels, supports WebGL fallback to the same static WebP, and respects reduced motion. No AI video, audio, new characters, or external video dependencies are included. Standalone file remains offline and self-contained with the existing image inline pipeline.

QA must verify visible idle pixel changes, real attack snapshots, no horizontal/vertical overflow at 375×812, defeated dimming, and frozen reduced-motion frames. Browser screenshots may be slow with headless SwiftShader; direct preserved WebGL buffer snapshots capture exact states without claiming a 6-second screenshot time is the game duration.
