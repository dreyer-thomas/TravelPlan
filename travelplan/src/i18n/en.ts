import type { Dictionary } from "@/i18n";

const en: Dictionary = {
  "app.brand": "TravelPlan",
  "header.openMenu": "Open menu",
  // Story 6.20. A new key rather than a reuse of `trips.detail.back`: that one reads "← Back to
  // trips" and keeps both of its readers (the two "trip not found" recovery panels), where the arrow
  // still describes an edge-anchored back link. This row sits in a vertical menu between "Language"
  // and "Sign out", where a leading arrow points at nothing, and it is a destination rather than a
  // way back - so it is named for where it goes.
  "header.trips": "All trips",
  // Story 15.3. The account page, where *Connected apps* lives.
  "header.account": "Account",
  // Story 5.10, AC2. Names the surface rather than the role - "Administration" alone would not say what
  // this administers, and the row is only ever shown to somebody who already is one.
  "header.userAdmin": "User administration",
  // Story 8.7. The second admin-only row, directly after the user administration.
  "header.aiUsage": "AI usage",
  "language.label": "Language",
  "language.saveError": "Unable to save language preference.",
  "language.en": "English",
  "language.de": "German",
  "auth.login": "Login",
  "auth.register": "Register",
  "auth.logout": "Sign out",
  "auth.login.title": "Welcome back",
  "auth.login.subtitle": "Sign in to see your trips.",
  "auth.login.success": "Signed in successfully.",
  "auth.login.submit": "Sign in",
  "auth.login.error": "Sign in failed. Please try again.",
  "auth.login.invalidCredentials": "Invalid email or password.",
  "auth.firstLogin.title": "Set your permanent password",
  "auth.firstLogin.subtitle": "Change the temporary password from your invitation before entering the trip planner.",
  "auth.firstLogin.success": "Password updated. Redirecting you into the app.",
  "auth.firstLogin.submit": "Save new password",
  "auth.firstLogin.error": "Unable to update password. Please try again.",
  "auth.firstLogin.initError": "Unable to initialize password change. Please refresh.",
  "auth.firstLogin.passwordLabel": "New password",
  "auth.firstLogin.notRequired": "Password change is no longer required for this account.",
  "auth.register.title": "Create your account",
  "auth.register.subtitle": "Ready in seconds.",
  "auth.register.success": "Account created successfully.",
  "auth.register.submit": "Create account",
  "auth.register.error": "Registration failed. Please try again.",
  "auth.register.emailExists": "An account already exists for this email.",
  "auth.register.initError": "Unable to initialize registration. Please refresh.",
  "auth.forgot.title": "Reset your password",
  "auth.forgot.subtitle": "Enter your email address. We'll send you a link to reset it.",
  "auth.forgot.success": "If an account exists for that email, a reset link has been sent.",
  "auth.forgot.submit": "Send reset link",
  "auth.forgot.error": "Password reset failed. Please try again.",
  "auth.forgot.initError": "Unable to initialize password reset. Please refresh.",
  "auth.resetEmail.subject": "Reset your TravelPlan password",
  "auth.resetEmail.body":
    "Someone (hopefully you) asked to reset the password for your TravelPlan account.\n\nOpen this link to choose a new password. It is valid for one hour:\n{url}\n\nIf you did not ask for this, ignore this email. Your password stays unchanged.",
  "auth.reset.title": "Set a new password",
  "auth.reset.subtitle": "Choose a new password for your account.",
  "auth.reset.success": "Password updated. You can now sign in.",
  "auth.reset.submit": "Save password",
  "auth.reset.error": "Password reset failed. Please try again.",
  "auth.reset.initError": "Unable to initialize password reset. Please refresh.",
  "auth.reset.tokenRequired": "Reset token is required",
  "auth.reset.tokenLabel": "Reset token",
  "auth.reset.newPassword": "New password",
  "auth.emailLabel": "Email",
  "auth.passwordLabel": "Password",
  "auth.emailRequired": "Email is required",
  "auth.emailInvalid": "Enter a valid email",
  "auth.passwordRequired": "Password is required",
  "auth.passwordMin": "Password must be at least 8 characters",
  "auth.passwordMax": "Password must be at most 72 characters",
  "auth.consentLabel": "I consent to data storage for trip planning",
  "auth.consentRequired": "Consent is required",
  "auth.tabs.signIn": "Sign in",
  "auth.tabs.register": "Register",
  "auth.emailPlaceholder": "name@example.com",
  "auth.passwordPlaceholderMin": "At least 8 characters",
  "auth.backToLogin": "Back to sign-in",
  "auth.hero.loginTitle": "Plan trips that don't feel like work.",
  "auth.hero.loginSubtitle": "Day plans, stays and budget in one place — together with the people you travel with.",
  "auth.hero.registerTitle": "Your first trip cockpit is waiting.",
  "auth.hero.registerSubtitle": "Register for free and set up your first trip in minutes.",
  "auth.hero.forgotTitle": "No problem — happens to the best of us.",
  "auth.hero.forgotSubtitle": "We'll send you a link that gets you back in under a minute.",
  "auth.hero.resetTitle": "Almost there.",
  "auth.hero.resetSubtitle": "Set a new password and you're back in your trip cockpit.",
  "auth.hero.firstLoginTitle": "One step before you start.",
  "auth.hero.firstLoginSubtitle": "Replace the temporary password from your invitation and the trip is yours.",
  "auth.login.forgotLink": "Forgot password?",
  "auth.login.noAccount": "No account yet?",
  "auth.login.registerLink": "Register now",
  "auth.register.haveAccount": "Already registered?",
  "auth.register.loginLink": "Sign in now",
  "auth.forgot.step": "Step 1 of 2",
  "auth.forgot.rememberedPrefix": "Remembered it?",
  "auth.reset.step": "Step 2 of 2",
  "auth.reset.confirmPassword": "Confirm password",
  "auth.reset.confirmPlaceholder": "Repeat password",
  "auth.reset.confirmRequired": "Please confirm your new password",
  "auth.reset.confirmMismatch": "Passwords do not match",
  "errors.csrfMissing": "Security token missing. Please refresh and try again.",
  "errors.csrfInvalid": "Invalid security token. Please refresh and try again.",
  "errors.network": "Unable to reach the server. Please try again.",
  "errors.rateLimited": "Too many attempts. Please try again later.",
  "errors.server": "Something went wrong. Please try again.",
  "errors.invalidJson": "Request could not be processed. Please try again.",
  "errors.unauthorized": "Authentication required. Please sign in.",
  "errors.forbidden": "Your role on this trip does not allow this action.",
  "errors.offlineUnavailable": "This is only available with a connection.",

  // Story 17.1: reading a saved trip without a connection.
  "offline.save": "Make available offline",
  "offline.saving": "Saving for offline use …",
  "offline.saved": "Saved offline, as of {date}",
  "offline.remove": "Remove offline copy",
  "offline.saveErrorNetwork": "Saving failed: no connection. Please try again.",
  "offline.saveErrorStorage": "Saving failed: there is not enough free space on this device.",
  "offline.iosHint": "First add TravelPlan to your home screen (Share → Add to Home Screen) and save the trip there. Safari may delete saved data after a while.",
  "offline.iosSaveAnyway": "Save here anyway",
  "offline.notice": "Offline – as of {date}",
  "offline.retry": "Try again",
  "offline.backOnline": "The connection is back.",
  "offline.switchToLive": "Load current data",
  "offline.openCopyHint": "The connection is poor.",
  "offline.openCopy": "Open offline copy",
  "offline.otherTrips": "Other trips need a connection.",
  "offline.tripNotSaved": "This trip is not saved on this device. It needs a connection.",
  "offline.pageUnavailable": "This page needs a connection.",
  "offline.copyUnreadable": "The offline copy cannot be read. Open TravelPlan once with a connection.",
  "offline.none": "There is no offline data on this device.",
  "offline.backToTrips": "To the saved trips",
  "offline.map": "Map needs a connection",
  "offline.fileUnavailable": "Not saved offline",
  "offline.dialogTitle": "Make available offline",
  "offline.dialogPlan": "The trip plan is always saved. You can add:",
  "offline.documents": "Documents",
  "offline.photos": "Photos",
  "offline.fileCountOne": "1 file, {size}",
  "offline.fileCount": "{count} files, {size}",
  "offline.noFiles": "No files",
  "offline.dialogSave": "Save",
  "offline.change": "Change documents and photos",
  "offline.progress": "{done} of {total} files, {doneSize} of {totalSize}",
  "offline.cancelDownload": "Cancel download",
  "offline.missingOne": "1 file is still missing.",
  "offline.missing": "{count} files are still missing.",
  "offline.loadMissing": "Download missing files",
  "offline.downloadingElsewhere": "The download is already running in another tab.",
  "offline.filesStorageFull": "There is not enough space on this device for all files. The trip plan is saved. You can leave out photos or documents.",
  "offline.filesComplete": "All chosen files are saved.",
  "offline.tapAgain": "Tap again to open",
  "offline.deleteAll": "Delete offline data from this device",
  "offline.deleteAllConfirm": "All trips saved offline will be deleted from this device. Without a connection you will not be able to read them any more.",
  "offline.deleteAllKeep": "Keep offline data",
  "demo.title": "Plan with calm clarity",
  "home.kicker": "Plan with calm clarity",
  "home.title": "A trip planner that keeps the whole journey in view.",
  "home.subtitle": "Organize stays, daily plans, and costs in one clear timeline. Start with the skeleton, fill the details, and see gaps disappear.",
  "home.cta.createAccount": "Create account",
  "home.cta.signIn": "Sign in",
  "home.howItWorks.kicker": "How it works",
  "home.howItWorks.title": "A calm, four-step planning flow.",
  "home.howItWorks.intro": "Start with the trip outline, add what you know, and let the timeline reveal what still needs attention.",
  "home.howItWorks.step1.title": "Set the date range",
  "home.howItWorks.step1.body": "Start a trip with start and end dates to generate the full timeline instantly.",
  "home.howItWorks.step2.title": "Add stays and anchors",
  "home.howItWorks.step2.body": "Drop in lodging and fixed plans so the core structure feels real right away.",
  "home.howItWorks.step3.title": "Fill day-by-day plans",
  "home.howItWorks.step3.body": "Layer in activities, notes, and links to keep each day clear and actionable.",
  "home.howItWorks.step4.title": "Review gaps and costs",
  "home.howItWorks.step4.body": "Use the timeline to spot open days, missing stays, and budget totals at a glance.",
  "trips.page.title": "Your trips",
  "trips.dashboard.title": "Trips in progress",
  "trips.dashboard.addTrip": "Add trip",
  "trips.dashboard.empty": "No trips yet. Select Add trip to start building your plan.",
  "trips.dashboard.loadError": "Unable to load trips.",
  "trips.dashboard.dayCount": "{count} days",
  // Two surfaces read this key - the row subtitle here and the timeline's Duration tile - and
  // `formatMessage` has no plural support, so a one-day trip needs its own literal on both.
  "trips.dashboard.dayCountOne": "1 day",
  "trips.dashboard.subline": "{tripCount} trips · {gapTripCount} with open items",
  // `formatMessage` has no plural support, so every count-bearing string needs its own singular twin.
  "trips.dashboard.sublineOne": "1 trip · {gapTripCount} with open items",
  // Drawn only when the list is capped at `TRIPS_LIST_LIMIT`, so the user is told the page is a page
  // rather than the whole account.
  "trips.dashboard.showingCount": "Showing {shown} of {total} trips",
  // `shown` is reachable at 1 - two matching trips with one dropped for a revoked membership - and
  // German conjugates the verb with it, so the twin is not cosmetic there.
  "trips.dashboard.showingCountOne": "Showing 1 of {total} trips",
  // `total` reaches 1 too: one matching trip whose only row is dropped for a revoked membership. The
  // plural key printed "of 1 trips". The line only draws when `total > shown`, so `total` of 1 forces
  // `shown` to 0 - which is why this twin and `showingCountOne` can never both apply.
  //
  // Not spelled `…TotalOne`, though it is the same kind of twin: the `…One` suffix is claimed by the
  // twin that strips to its own plural key, and `test/i18nDictionaries.test.ts` derives that pairing
  // by stripping it. `showingCount` already has such a twin, and a second `…One` on one plural would
  // either fail that check or need a dead `showingCountTotal` invented to satisfy it.
  "trips.dashboard.showingCountTotalSingular": "Showing {shown} of 1 trip",
  "trips.dashboard.statActiveTrips": "Active trips",
  "trips.dashboard.statTotalCost": "Costs so far (all trips)",
  "trips.dashboard.statOpenItems": "Open items",
  // `formatMessage` is a plain {key} substituter with no plural support, so the singular is its own
  // key rather than a fixed plural - "1 Tage offen" would be a visible defect in the primary language.
  "trips.dashboard.statusGap": "{count} days open",
  "trips.dashboard.statusGapOne": "1 day open",
  "trips.dashboard.statusPlanned": "Fully planned",
  "trips.dashboard.statusUpcoming": "Upcoming · planning open",
  "trips.dashboard.statusPast": "Completed",
  "trips.dashboard.costSoFar": "Costs so far",
  "trips.dashboard.costTotal": "Total costs",
  "trips.dashboard.openTripAria": "Open trip {trip}",
  "trips.dashboard.openSharedTripAria": "Open trip {trip}, shared with you as {role}",
  "trips.create.title": "Create a new trip",
  "trips.create.helper": "Give your trip a name and a date range to generate a full set of planning days.",
  "trips.create.submit": "Create trip",
  "trips.create.initError": "Unable to initialize trip creation. Please refresh.",
  "trips.create.error": "Trip creation failed. Please try again.",
  "trips.create.success": "Trip created with {count} days.",
  // The toast is the first thing a new trip says about itself, so a singular twin rather than
  // "created with 1 days" - `formatMessage` substitutes {count} and knows no plural rules.
  "trips.create.successOne": "Trip created with 1 day.",
  "trips.create.uploadError": "Trip created, but the hero image upload failed. Please try again.",
  "trips.form.name": "Trip name",
  "trips.form.namePlaceholder": "e.g. Spring in Kyoto",
  "trips.form.startDate": "Start date",
  "trips.form.endDate": "End date",
  "trips.form.startLocation": "Start location (optional)",
  "trips.form.destinationLocation": "Destination (optional)",
  "trips.form.locationResolveError": "Resolve this location before creating the trip",
  "trips.form.heroImage": "Hero image (optional)",
  "trips.form.heroImageHelper": "JPEG, PNG, or WebP up to 5MB.",
  "trips.form.nameRequired": "Trip name is required",
  "trips.form.dateRequired": "Date is required",
  "trips.form.dateInvalid": "Use YYYY-MM-DD or DD.MM.YYYY",
  "trips.edit.title": "Edit trip",
  "trips.edit.submit": "Save changes",
  "trips.edit.open": "Edit trip",
  "trips.edit.initError": "Unable to initialize edit form. Please refresh.",
  "trips.edit.error": "Trip update failed. Please try again.",
  "trips.edit.uploadError": "Trip updated, but the hero image upload failed. Please try again.",
  "trips.delete.title": "Delete trip?",
  "trips.delete.body": "This will remove “{name}” and all of its days. This action cannot be undone.",
  "trips.delete.submit": "Delete trip",
  // Story 6.25 AC3. The safe half of a destructive confirmation, and it names the outcome it
  // preserves rather than the mechanism — "Keep trip" beside "Delete trip" is two results side by
  // side, where "Cancel" beside "Delete trip" asked the reader to work out *what* was being
  // cancelled: the question, or the deletion? See EXPERIENCE.md.Voice and Tone.
  "trips.delete.keep": "Keep trip",
  "trips.delete.open": "Delete trip",
  // `.open` rather than the `.action` Story 7.8 retired: across this block `.action` is a dialog's
  // submit label ("Start import") while `.open` is the trigger that sits in a card ("Import backup",
  // "Edit trip", "Delete trip"). Export opens no dialog, so it is a trigger.
  "trips.export.open": "Export backup",
  "trips.export.error": "Trip export failed. Please try again.",
  "trips.documentsArchive.open": "All documents (ZIP)",
  "trips.documentsArchive.empty": "This trip has no documents yet.",
  "trips.documentsArchive.tooLarge": "This trip has too many documents for one ZIP file.",
  "trips.documentsArchive.error": "The documents could not be downloaded. Please try again.",
  "trips.documentsArchive.fileSuffix": "Documents",
  "trips.documentsArchive.bucketFolder": "Bucket list",
  "trips.documentsArchive.missingSuffix": "MISSING",
  "trips.documentsArchive.missingBody": "\"{fileName}\" ({entry}) could not be included in this archive. The original is still attached in TravelPlan.",
  "trips.import.open": "Import backup",
  "trips.import.action": "Start import",
  // Story 6.25. The post-import footer's acknowledgement. It read `common.close` until the title-row
  // `✕` arrived and put two controls named "Close" in one dialog, which a screen reader cannot
  // distinguish. "Done" also names the outcome rather than the mechanism — Voice and Tone.
  "trips.import.done": "Done",
  "trips.import.title": "Import trip backup",
  "trips.import.fileLabel": "Backup file",
  "trips.import.fileHelp": "Select a .zip backup exported from TravelPlan. Older .json backups still work.",
  "trips.import.fileRequired": "Please select a backup file.",
  "trips.import.fileTooLarge": "Backup file is larger than {limit} MB.",
  "trips.import.invalidFile": "That file is not a TravelPlan backup. Select a .zip or .json export.",
  "trips.import.validationError": "This backup could not be read. It may be incomplete or damaged.",
  "trips.import.uploadFailed": "The upload did not arrive complete. Please try sending the file again.",
  "trips.import.issuesHeading": "What the server found",
  "trips.import.issuesTruncated": "and {count} more",
  "trips.import.warningsHeading": "Missing from this backup",
  "trips.import.targetMissing": "The trip to overwrite no longer exists.",
  "trips.import.targetInvalid": "That trip can no longer be overwritten. Pick another one or create a new trip.",
  "trips.import.conflictError": "Trip with this name already exists.",
  "trips.import.conflictHelp": "Choose how to resolve this conflict.",
  "trips.import.conflictSelectLabel": "Trip to overwrite",
  "trips.import.strategyOverwrite": "Overwrite existing trip",
  "trips.import.strategyCreateNew": "Create new trip",
  "trips.import.successCreated": "Imported “{name}” as a new trip.",
  "trips.import.successOverwritten": "Replaced the existing trip “{name}”.",
  "trips.import.summaryDays": "Days",
  "trips.import.summaryPhotos": "Photos",
  "trips.import.summaryDocuments": "Documents",
  "trips.import.summarySegments": "Travel segments",
  "trips.import.summaryBucket": "Bucket list",
  "trips.import.error": "Trip import failed. Please try again.",
  "trips.import.inProgress": "Another import of this trip is already running. Please wait for it to finish.",
  "trips.import.initError": "Unable to initialize import. Please refresh.",
  "trips.delete.initError": "Unable to initialize deletion. Please refresh.",
  "trips.delete.error": "Trip deletion failed. Please try again.",
  "trips.detail.back": "← Back to trips",
  "trips.detail.title": "Trip timeline",
  "trips.detail.subtitle": "Review each day and keep your itinerary organized.",
  "trips.detail.notFoundTitle": "Trip not found",
  "trips.detail.notFoundBody": "This trip might have been deleted or you may not have access to it.",
  "trips.detail.loadError": "Unable to load trip.",
  "trips.share.open": "Share trip",
  "trips.share.title": "Share trip",
  "trips.share.subtitle": "Invite access by email",
  "trips.share.inviteLabel": "Invite person",
  "trips.share.accessLabel": "Access ({count})",
  "trips.share.roleLabel": "Role",
  "trips.share.roleViewer": "Viewer",
  "trips.share.roleContributor": "Contributor",
  "trips.share.roleOwner": "Owner",
  "trips.share.temporaryPasswordOptionalLabel": "Temporary password (new accounts only)",
  "trips.share.temporaryPasswordHelp": "Required only when creating a brand-new account. Existing accounts keep their current password.",
  "trips.share.submit": "Invite",
  "trips.share.remove": "Remove",
  "trips.share.removeAria": "Remove {email}",
  "trips.share.empty": "No collaborators added yet.",
  "trips.share.success": "Collaborator added successfully.",
  "trips.share.removeSuccess": "Access removed.",
  "trips.share.linkSuccess": "Collaborator linked successfully.",
  "trips.share.validationError": "Check the collaborator details and try again.",
  "trips.share.duplicateError": "This person is already linked to the trip.",
  "trips.share.ownerEmailError": "You cannot add the trip owner's email as a collaborator.",
  "trips.share.error": "Unable to add collaborator. Please try again.",
  "trips.share.removeError": "Unable to remove collaborator. Please try again.",
  "trips.share.initError": "Unable to load sharing controls. Please refresh.",
  "trips.share.viewRegisteredUsers": "View all registered users",
  // No leading "←" glyph, unlike its siblings here. Story 6.19 moved this label out of a button in
  // the day hero's top-left corner and into the first row of the hero's `⋯` menu, where the arrow
  // pointed at a shape that no longer exists: menu rows read as a vertical list of destinations, not
  // as a back affordance anchored to an edge. The wording is unchanged, so the command is still named
  // the same thing - only the decoration went. The day-not-found card shares this key and loses the
  // glyph with it, which is correct for the same reason: it is a standalone action in a card, not a
  // back link pinned to the top-left of a page. `trips.detail.back`, `trips.costOverview.back` and
  // `trips.overviewMap.back` keep theirs - those are still edge-anchored back links.
  "trips.dayView.back": "Back to trip",
  "trips.dayView.mapBack": "← Back to day",
  "trips.dayView.title": "Day {index}",
  "trips.dayView.titleWithNote": "Day {index}: {note}",
  "trips.dayView.notFoundTitle": "Day not found",
  "trips.dayView.notFoundBody": "This day might have been removed or you may not have access to it.",
  "trips.dayView.loadError": "Unable to load day details.",
  "trips.dayView.previousAria": "Go to previous day",
  "trips.dayView.nextAria": "Go to next day",
  "trips.dayView.timelineTitle": "Day timeline",
  "trips.dayView.timelineEmpty": "No day details yet. Add a stay or day plan item to begin.",
  "trips.dayView.previousNightTitle": "Previous night accommodation",
  "trips.dayView.previousNightEmpty": "No previous-night accommodation set.",
  "trips.dayView.activitiesTitle": "Day activities",
  "trips.dayView.activitiesEmpty": "No activities planned yet.",
  "trips.dayView.currentNightTitle": "Current night accommodation",
  "trips.dayView.currentNightEmpty": "No current-night accommodation set.",
  "trips.dayView.coverageLegendStay": "Accommodation",
  "trips.dayView.coverageLegendActivity": "Activity",
  "trips.dayView.coverageLegendTravel": "Travel",
  "trips.dayView.coverageLegendGap": "Open",
  "trips.dayView.coverageAxisDescription": "The coverage bar spans the full day, from 00:00 to 24:00.",
  "trips.dayView.approxTimeRange": "approx. {range}",
  "trips.dayView.statDay": "Day",
  "trips.dayView.statDayValue": "{index} / {total}",
  "trips.dayView.statTravelTime": "Travel time",
  "trips.dayView.statSpendToday": "Spend",
  "trips.dayView.statCheckInGeneric": "Check-in",
  "trips.dayView.costCardTitle": "Costs today",
  "trips.dayView.costCardSubtitle": "expenses recorded so far, day {index}",
  "trips.dayView.mapCaption": "{count} stops · open the full map",
  "trips.dayView.mapCaptionOne": "1 stop · open the full map",
  "trips.dayView.budgetItemPreviousNight": "Previous night: {name}",
  "trips.dayView.budgetItemCurrentNight": "Current night: {name}",
  "trips.dayView.budgetItemPlan": "Activity {index}",
  "trips.dayView.budgetNoAmount": "No cost captured",
  "trips.dayView.budgetEmpty": "No budget entries for this day yet.",
  "trips.dayView.mapTitle": "Day map",
  "trips.dayView.mapExpand": "Expand map",
  "trips.dayView.mapDialogTitle": "Map details",
  "trips.dayView.mapEmptyTitle": "No locations to map yet",
  "trips.dayView.mapEmptyBody": "Add locations to stays or plan items to see the route.",
  "trips.dayView.mapMissingTitle": "Missing locations",
  "trips.dayView.mapMissingTag": "Missing",
  "trips.dayView.routingUnavailableTitle": "Routing unavailable",
  "trips.dayView.routingUnavailableBody": "Showing direct line order. Check your connection and try again.",
  "trips.dayView.ganttAriaLabel": "Day schedule overview",
  "trips.dayView.ganttSummary": "Planned {planned}, Unplanned {unplanned}",
  "trips.dayView.ganttSummaryAssumed": "Planned {planned}, Unplanned unknown until a check-in time is set",
  "trips.dayView.ganttFullyPlanned": "Fully planned day",
  "trips.dayView.ganttHoursMinutes": "{hours}h {minutes}m",
  "trips.dayView.ganttHours": "{hours}h",
  "trips.dayView.ganttMinutes": "{minutes}m",
  "trips.dayView.moreActions": "More actions",
  "trips.dayView.printAction": "Print day",
  "trips.dayView.fixedTimeLabel": "Fixed time",
  "trips.dayPrint.back": "← Back to day",
  "trips.dayPrint.loadError": "Unable to load day for printing.",
  // DW-230. Everything the day print sheet draws, which until now was English literals inside
  // `TripDayPrintDocument.tsx` while every route to it was fully translated. Each value here is the
  // literal it replaced, character for character — the printed English output is the regression gate, and
  // the sheet's thirty-three existing assertions are what hold it.
  //
  // `metaTitle` is the browser tab title, which is also what the browser stamps into the printed page
  // header, so it is printed text and not only chrome.
  "trips.dayPrint.metaTitle": "Day itinerary",
  // The note, when there is one, is appended after a colon by the component rather than being a second
  // key: it is user text, and a placeholder for it would invite a translation that moves it somewhere the
  // colon no longer fits.
  "trips.dayPrint.dayHeading": "Day {index}",
  "trips.dayPrint.routeSection": "Day route",
  "trips.dayPrint.mapsLink": "Navigate in Google Maps ↗",
  // The singular twin, for the same reason `trips.documents.showMoreDocumentsOne` has one: `formatMessage`
  // substitutes `{count}` and has no plural support.
  "trips.dayPrint.missingLocationsOne": "Route omits 1 stop with no saved location",
  "trips.dayPrint.missingLocations": "Route omits {count} stops with no saved location",
  "trips.dayPrint.itinerarySection": "Itinerary",
  // Story 10.2: the only money the printed sheet draws. Labelled rather than bare, because on paper
  // there is no pill, no column header and no dialog to open - the figure has to say what it is.
  "trips.dayPrint.cost": "Cost: {value}",
  "trips.dayPrint.empty": "No details recorded for this day.",
  "trips.dayPrint.previousStay": "Previous night accommodation",
  "trips.dayPrint.currentStay": "Tonight's accommodation",
  "trips.dayPrint.checkOut": "Check-out: {time}",
  "trips.dayPrint.checkIn": "Check-in: {time}",
  // The positional name a titleless, textless activity gets. Read by the sheet's itinerary card *and*,
  // through `collectTimelineDocuments`, by the packet's label pages — the two must name the same activity
  // with the same words and the same number, which is why one key serves both.
  //
  // **This is the one `trips.dayPrint.*` value that is also drawn into a PDF, so it must survive
  // `toWinAnsiText` unchanged** — the same rule the `packetLabel*` block below carries, and
  // `i18nDictionaries.test.ts` asserts it here for the same reason. Its neighbours are HTML only and may
  // use any character (`mapsLink` carries a `↗`); this one becomes a packet label page's `entryLabel`,
  // drawn with `StandardFonts.Helvetica`, which *throws at draw time* on anything outside WinAnsi. Plain
  // ASCII punctuation only. Umlauts are fine — they are inside the sanitiser's Latin-1 range.
  "trips.dayPrint.planItemFallback": "Plan item {position}",
  // Deliberately not `trips.dayView.ganttHours`/`ganttMinutes`, which read the same in English. That pair
  // labels a screen bar chart and this pair a printed travel segment; German splits them ("{hours}h"
  // against "{hours} Std."), so sharing the key would force one surface to take the other's register.
  "trips.dayPrint.durationHours": "{hours}h",
  "trips.dayPrint.durationMinutes": "{minutes}m",
  "trips.dayPrint.documentsAppendixHeading": "Documents not included in this printout",
  "trips.dayPrint.documentsAppendixNote":
    "These PDF files are not part of this printout. Download the day's document packet from the day screen to have them offline.",
  "trips.dayTransfer.moveAction": "Move activities",
  "trips.dayTransfer.swapAction": "Swap activities",
  "trips.dayTransfer.moveDescription": "Move all activities from this day to another day. Accommodation stays on its original date.",
  "trips.dayTransfer.swapDescription": "Swap all activities between this day and another day. Accommodation stays on its original date.",
  "trips.dayTransfer.targetLabel": "Target day",
  "trips.dayTransfer.moveOverwriteWarning": "Activities already exist on the selected day. Moving will delete them before reassignment.",
  "trips.dayTransfer.confirmMove": "Confirm move",
  "trips.dayTransfer.confirmSwap": "Confirm swap",
  "trips.dayTransfer.sameDayError": "Select a different day for this transfer.",
  "trips.dayTransfer.moveError": "Unable to move activities. Please try again.",
  "trips.dayTransfer.swapError": "Unable to swap activities. Please try again.",
  "trips.dayTransfer.moveStale": "The day was just changed – the activities were not moved.",
  "trips.dayTransfer.swapStale": "The day was just changed – the activities were not swapped.",
  // Story 16.1 (FR58). The trip's packing list page and its overview card.
  "trips.packingList.title": "Packing list",
  "trips.packingList.back": "← Back to trip",
  "trips.packingList.openAria": "Open packing list",
  "trips.packingList.progress": "{packed} of {total} packed",
  "trips.packingList.emptyShort": "Empty yet",
  "trips.packingList.empty": "Nothing on the list yet.",
  "trips.packingList.loading": "Loading packing list...",
  "trips.packingList.loadError": "The packing list could not be loaded.",
  "trips.packingList.saveError": "That did not work. Please try again.",
  "trips.packingList.forbidden": "You can only view this packing list.",
  "trips.packingList.nameLabel": "Item",
  "trips.packingList.categoryLabel": "Category (optional)",
  "trips.packingList.add": "Add",
  "trips.packingList.filterAll": "All",
  "trips.packingList.filterOpen": "Not packed yet",
  "trips.packingList.filterLabel": "Show",
  "trips.packingList.groupCount": "{category} {packed}/{total}",
  "trips.packingList.other": "Other",
  "trips.packingList.alreadyOnList": "'{name}' is already on the list.",
  "trips.packingList.duplicateName": "An item with this name already exists.",
  "trips.packingList.editTitle": "Edit item",
  "trips.packingList.editAria": "Edit {name}",
  "trips.packingList.save": "Save",
  "trips.packingList.delete": "Delete",
  "trips.packingList.deleteTitle": "Delete item?",
  "trips.packingList.deleteDaysOne": "Also removed from 1 day?",
  "trips.packingList.deleteDays": "Also removed from {count} days?",
  "trips.packingList.deleteKeep": "Keep",
  "trips.packingList.deleteConfirm": "Delete",
  "trips.packingList.toggleAria": "{name} packed",
  "trips.packingList.packedMark": "Packed",
  "trips.packingList.allPacked": "Everything is packed.",
  "trips.packingList.allPackedSelection": "Everything in your selection is packed.",
  "trips.packingList.categoryFilterLabel": "Categories",
  "trips.packingList.allCategories": "All categories",
  "trips.packingList.selectionProgress": "Selection: {packed} of {total} packed",
  "trips.packingList.suggest.clothing": "Clothing",
  "trips.packingList.suggest.electronics": "Electronics",
  "trips.packingList.suggest.toiletries": "Toiletries",
  "trips.packingList.suggest.documents": "Documents",
  "trips.packingList.suggest.medication": "Medication",
  // Story 16.2 (FR59). What the day needs: the day view's take-along section.
  "trips.packingList.dayTitle": "Take along",
  "trips.packingList.dayAdd": "Add",
  "trips.packingList.dayAddAria": "Add to take along",
  "trips.packingList.dayPickerTitle": "Add to take along",
  "trips.packingList.dayPickerLabel": "Search or type a new item",
  "trips.packingList.dayCreateOption": "Create '{name}'",
  "trips.packingList.dayCreate": "Create",
  "trips.packingList.dayRemoveAria": "Remove {name} from this day",
  "trips.packingList.dayAlreadyLinked": "Already on this day.",
  "trips.packingList.dayLoadError": "Could not load the take-along list.",
  // Story 16.7 (FR58 amended). Not needed this time: the item's third state.
  "trips.packingList.markNotNeeded": "Not needed this time",
  "trips.packingList.markNeeded": "Needed after all",
  "trips.packingList.markNeededAria": "Mark {name} needed",
  "trips.packingList.notNeededSection": "Not needed ({count})",
  "trips.packingList.notNeededTitle": "Not needed this time?",
  "trips.packingList.notNeededDaysOne": "Remove from 1 day?",
  "trips.packingList.notNeededDays": "Remove from {count} days?",
  "trips.packingList.notNeededCancel": "Cancel",
  "trips.packingList.notNeededConfirm": "Not needed",
  "trips.packingList.progressWithNotNeeded": "{packed} of {total} packed · {notNeeded} not needed",
  "trips.packingList.allNotNeeded": "Nothing on the list is needed this time.",
  "trips.packingList.allNotNeededSelection": "Nothing in this selection is needed this time.",
  "trips.packingList.notNeededError": "This item is marked not needed this time.",
  "trips.packingList.dayMarkNeededOption": "Mark '{name}' needed and add",
  // Story 16.8. Tags on packing items.
  "trips.packingList.tagsLabel": "Tags",
  "trips.packingList.tagFilterLabel": "Tags",
  "trips.packingList.allTags": "All tags",
  "trips.packingList.tagLimit": "At most 10 tags.",
  "trips.packingList.tagRemoveAria": "Remove tag {tag}",
  "trips.packingList.tooManyTags": "This item would have too many tags.",
  // Story 16.5: copy from another trip.
  "trips.packingList.copyOpen": "Copy from another trip",
  "trips.packingList.copyTitle": "Copy from another trip",
  "trips.packingList.copyChooseTrip": "From which trip?",
  "trips.packingList.copyNoSources": "No other trip has a packing list.",
  "trips.packingList.copyLoadError": "Could not be loaded.",
  "trips.packingList.copyItemCount": "{count} items",
  "trips.packingList.copyItemCountOne": "1 item",
  "trips.packingList.copyBack": "Other trip",
  "trips.packingList.copySelectedCount": "{selected} of {total} selected",
  "trips.packingList.copySelectGroupAria": "{category}: select all",
  "trips.packingList.copyConfirm": "Copy {count}",
  "trips.packingList.copyAlreadyOnList": "already on the list",
  "trips.packingList.copyWasNotNeeded": "not needed there",
  "trips.packingList.copySourceGone": "That trip is no longer available.",
  "trips.packingList.copyResultAdded": "{count} items added.",
  "trips.packingList.copyResultAddedOne": "1 item added.",
  "trips.packingList.copyResultNone": "Nothing added.",
  "trips.packingList.copyResultExisted": "{count} were already on the list.",
  "trips.packingList.copyResultExistedOne": "1 was already on the list.",
  "trips.packingList.suggestTag.buy": "Buy",
  "trips.packingList.suggestTag.repair": "Repair",
  "trips.packingList.suggestTag.charge": "Charge",
  "trips.packingList.suggestTag.customs": "Declare at customs",
  "trips.costOverview.back": "← Back to trip",
  "trips.costOverview.title": "Cost overview",
  "trips.costOverview.columnDay": "Day",
  "trips.costOverview.columnItems": "Cost positions",
  "trips.costOverview.columnDayTotal": "Day total",
  "trips.costOverview.empty": "No costs captured for this trip yet.",
  "trips.costOverview.emptyDay": "No cost positions yet.",
  "trips.costOverview.emptyMonths": "No open costs scheduled yet.",
  "trips.costOverview.modeLabel": "Cost overview mode",
  "trips.costOverview.modeDays": "Days",
  "trips.costOverview.modeMonths": "Months",
  "trips.costOverview.monthTotalLabel": "Month total: {total}",
  "trips.costOverview.tripTotalLabel": "Trip total: {total}",
  "trips.costOverview.openAria": "Open cost overview",
  "trips.travelSegment.addPrompt": "Add travel segment",
  "trips.travelSegment.addAction": "Add travel",
  "trips.travelSegment.editAction": "Edit travel",
  "trips.travelSegment.addTitle": "Add travel segment",
  "trips.travelSegment.editTitle": "Edit travel segment",
  "trips.travelSegment.fromLabel": "From",
  "trips.travelSegment.toLabel": "To",
  "trips.travelSegment.transportLabel": "Transport",
  // Story 6.18 replaced the single "Duration (HH:mm)" field with an hours box and a minutes box, so
  // there is no longer one label to carry. Both are short on purpose: they sit side by side inside
  // one column of a dialog that has to fit a 390px phone, and each is its field's accessible name.
  "trips.travelSegment.durationHoursLabel": "Duration (h)",
  "trips.travelSegment.durationMinutesLabel": "Duration (min)",
  "trips.travelSegment.distanceLabel": "Distance (km)",
  "trips.travelSegment.distanceOptionalLabel": "Distance (km, optional)",
  // Story 6.30: both distance errors name the one-decimal cap and carry the same both-separators
  // example, because the distance field's `helperText` is error-only - these two strings *are* its
  // helper, and a refusal that does not say what is accepted leaves the user no next move.
  //
  // "1000 not 1.000" is there for the case the cap exists for, and it is the half that is easy to
  // leave out. Someone typing `1,000` believes they typed a *thousand*, not a decimal, so "at most one
  // decimal" describes a rule they do not think they broke and leaves them nothing to try. Naming the
  // repair is what turns the refusal into the visible question the cap was for.
  "trips.travelSegment.distanceInvalid":
    "Enter a distance greater than 0 with at most one decimal: 12.5 or 12,5, and 1000 not 1.000, or leave empty.",
  "trips.travelSegment.linkLabel": "Link (optional)",
  "trips.travelSegment.linkHelper": "Paste a Google Maps or other directions link",
  "trips.travelSegment.linkInvalid": "Enter a valid http(s) link",
  // Story 6.17: the three dialog-action labels are deliberately identical in both dictionaries.
  // "Maps", "Plan" and "OK" are words German uses unchanged, and the dialog's action row has to fit
  // a 390px phone, where "Plan with Maps" / "Speichern" wrapped mid-row.
  "trips.travelSegment.calculateGoogleMapsRoute": "Plan",
  "trips.travelSegment.refreshGoogleMapsRoute": "Plan",
  // Story 6.17: `trips.travelSegment.save`, not `common.save`. This is the one dialog whose save
  // button says "OK"; a `common.` key with that value would hand the next dialog an OK button.
  "trips.travelSegment.save": "OK",
  "trips.travelSegment.googleMapsUnavailableHelper":
    "Add a location to both adjacent items.",
  "trips.travelSegment.googleMapsManualModeHelper":
    "Automatic route import covers car, walking and cycling. Every other mode is entered manually.",
  "trips.travelSegment.googleMapsNoRouteForMode":
    "No route is available for this travel mode between these two places. Enter the duration and distance manually.",
  "trips.travelSegment.googleMapsFallbackActive":
    "Route import failed. Enter duration and distance manually.",
  "trips.travelSegment.googleMapsPrefillSuccess":
    "Route details were prefilled from Maps.",
  "trips.travelSegment.openLink": "Maps",
  "trips.travelSegment.durationRequired": "Duration is required",
  "trips.travelSegment.distanceRequired": "Distance is required for car travel",
  "trips.travelSegment.distancePositive":
    "Enter a distance greater than 0 with at most one decimal: 12.5 or 12,5, and 1000 not 1.000",
  "trips.travelSegment.initError": "Unable to initialize travel segment editor. Please refresh.",
  "trips.travelSegment.saveError": "Travel segment update failed. Please try again.",
  // Story 8.5. The orphaned-leg block, and the refusal that now points at it.
  //
  // "Orphaned leg" is the word the whole story is written in, so it is the word on screen: a row the
  // day still holds and the timeline no longer draws. The description says *why* it is not drawn and,
  // in the same breath, why the app did not simply delete it — mode, duration and distance are the
  // user's own measurements, and only they can decide the leg is finished with.
  "trips.travelSegment.orphanTitle": "Orphaned travel legs",
  "trips.travelSegment.orphanDescription":
    "These legs connect two points the day no longer puts next to each other, so the timeline above cannot draw them. Their transport, duration and distance are yours — remove a leg only when you no longer need it.",
  "trips.travelSegment.orphanUncounted": "{duration} not counted in this day's travel time",
  "trips.travelSegment.orphanUnknownEndpoint": "No longer on this day",
  // Names the leg, not just the action: several orphans on one day would otherwise give a screen
  // reader a set of buttons all called "Remove", with nothing to tell them apart.
  //
  // Worded connectors rather than the "{from} → {to}" the row shows: an arrow is announced as nothing
  // by most screen readers, which turned this into "Remove travel leg Museum Park". And `{details}` -
  // the same mode · duration · distance the row displays - because two orphans whose endpoints have all
  // been deleted both resolve to `orphanUnknownEndpoint`, and without it their buttons had one
  // identical name between them.
  "trips.travelSegment.orphanRemoveAction": "Remove travel leg from {from} to {to}, {details}",
  "trips.travelSegment.orphanRemoveConfirm":
    "Remove this travel leg? Its transport, duration and distance are deleted with it.",
  "trips.travelSegment.orphanRemoveError": "The travel leg could not be removed. Please try again.",
  // The message the 2026-08-07 production report was about. "Travel segment already exists" was true
  // and useless: the row existed, was invisible, and there was nowhere to go and look at it. This says
  // what the constraint refused and where the row it refused over can be found. Shown on the *create*
  // path only — an edit conflict would be pointing the user at a list for the row already open in
  // front of them.
  //
  // Review correction: it used to assert the existing row is an orphan, and that is only one of the
  // two ways to get here. Create mode is entered whenever *this tab* holds no row for the pair, which
  // includes the ordinary case of a collaborator (or a second tab) having just added a perfectly
  // adjacent leg — sending that user to an "Orphaned travel legs" block that does not exist on their
  // day. So the sentence now says what is true either way: reload, and the row is on the timeline or
  // in that list.
  "trips.travelSegment.existsHint":
    "A travel leg between these two points already exists — it was added since this day was loaded, or the day no longer puts these two points next to each other. Reload the day to find it: on the timeline, or under \"Orphaned travel legs\".",
  "trips.travelSegment.kmSuffix": "km",
  "trips.travelSegment.transport.car": "Car",
  "trips.travelSegment.transport.ship": "Ship",
  "trips.travelSegment.transport.flight": "Flight",
  "trips.travelSegment.transport.walking": "Walking",
  "trips.travelSegment.transport.cycling": "Cycling",
  "trips.travelSegment.transport.train": "Train",
  "trips.travelSegment.transport.bus": "Bus",
  "trips.dayImage.title": "Day image",
  "trips.dayImage.empty": "No day image selected yet.",
  "trips.dayImage.editAction": "Edit day details",
  "trips.dayImage.dialogTitle": "Edit day details",
  "trips.dayImage.fileLabel": "Day image",
  "trips.dayImage.fileHelper": "Upload JPEG, PNG, or WebP up to 15MB.",
  // Re-added by 7.7 (AC7). 7.3 dropped it when the day *hero* became decorative; the editing dialog's
  // preview is not — it is the only confirmation a non-sighted owner gets that an upload landed.
  "trips.dayImage.previewAlt": "Current day image",
  "trips.dayImage.noteLabel": "Day note",
  "trips.dayImage.noteHelper": "Optional short note for this day (max 280 characters)",
  "trips.dayImage.saveAction": "Save day details",
  "trips.dayImage.removeAction": "Remove image",
  "trips.dayImage.invalidUrl": "Enter a valid image URL.",
  "trips.dayImage.uploadError": "Day image upload failed. Please try again.",
  "trips.image.unsupportedFormat": "Unsupported image format. Please choose a JPEG, PNG, or WebP file.",
  "trips.dayImage.saveError": "Day image update failed. Please try again.",
  "trips.timeline.title": "Day list",
  "trips.timeline.empty": "No days found for this trip yet.",
  "trips.timeline.missingPlan": "Missing plan",
  "trips.timeline.dayLabel": "Day {index}",
  "trips.stay.daySubtitle": "{dayLabel} · {date}",
  "trips.timeline.openDay": "Open day view",
  "trips.timeline.openDayNamed": "Open day view: {day}",
  "trips.timeline.activeTripKicker": "Active trip",
  "trips.timeline.noAccommodation": "No accommodation",
  "trips.timeline.costSummaryTitle": "Cost so far",
  "trips.timeline.costSummarySubtitle": "expenses recorded so far · whole trip",
  "trips.timeline.costAccommodationLine": "Accommodation",
  "trips.timeline.costActivitiesLine": "Activities & excursions",
  "trips.timeline.statDuration": "Duration",
  "trips.timeline.statStations": "Stations",
  "trips.timeline.statTotalDistance": "Total distance",
  "trips.timeline.distanceSummaryTitle": "Distance",
  "trips.timeline.distanceSummarySubtitle": "planned travel · whole trip",
  "trips.timeline.distanceLegCountOne": "1 leg",
  "trips.timeline.distanceLegCount": "{count} legs",
  "trips.timeline.distanceEmpty": "No travel planned yet.",
  "trips.timeline.gapAlertTitle": "Action needed: Day {dayIndex}",
  "trips.timeline.gapAlertBody": "No accommodation has been recorded yet for day {dayIndex} ({date}).",
  "trips.overviewMap.title": "Route",
  "trips.overviewMap.expand": "Expand map",
  // DW-15: deliberately the same wording as `trips.dayView.mapCaption*` rather than a route-specific
  // phrasing - one caption vocabulary across every map surface. `formatMessage` is plain {key}
  // substitution with no plural handling, so the singular needs its own key.
  "trips.overviewMap.mapCaption": "{count} stops · open the full map",
  "trips.overviewMap.mapCaptionOne": "1 stop · open the full map",
  "trips.overviewMap.back": "← Back to trip overview",
  "trips.overviewMap.emptyTitle": "No mapped places yet",
  "trips.overviewMap.emptyBody": "Add locations to stays or plan items to see markers here.",
  "trips.overviewMap.missingTitle": "Missing locations",
  "trips.overviewMap.missingTag": "Missing",
  "trips.overviewMap.popupStay": "Stay",
  "trips.overviewMap.popupPlanItem": "Plan item",
  "trips.overviewMap.popupNoNotes": "No notes added for this stay.",
  "trips.overviewMap.openLinkedItem": "Open details",
  "trips.bucketList.title": "Bucket list",
  "trips.bucketList.addAction": "Add idea",
  "trips.bucketList.addToDayAction": "Schedule on this day",
  "trips.bucketList.loading": "Loading bucket list...",
  "trips.bucketList.empty": "No bucket list items yet.",
  "trips.bucketList.loadError": "Unable to load bucket list items.",
  "trips.bucketList.countLine": "{count} entries",
  // Collapsed is this panel's default state and this line is all of it, so "1 entries" would be the
  // whole visible content - the singular gets its own key, `formatMessage` having no plural support.
  "trips.bucketList.countLineOne": "1 entry",
  "trips.bucketList.expandAction": "Expand bucket list",
  "trips.bucketList.collapseAction": "Collapse bucket list",
  "trips.bucketList.deleteError": "Bucket list item removal failed. Please try again.",
  // Story 14.1: "+" on a Day Detail row moves the idea onto the day; this is its failure.
  "trips.bucketList.scheduleError": "Could not be scheduled. Please try again.",
  "trips.bucketList.scheduleStale": "The day was just changed – the idea was not scheduled. Please try again.",
  "trips.bucketList.editAction": "Edit item",
  "trips.bucketList.deleteAction": "Delete item",
  "trips.bucketList.deleteTitle": "Delete bucket list item?",
  "trips.bucketList.deleteBody": "This will remove the item from your trip bucket list.",
  "trips.bucketList.deleteConfirm": "Delete item",
  // Story 6.25 AC3, the second of the two carved-out confirmations. Same rule as
  // `trips.delete.keep`: the safe half names what it preserves.
  "trips.bucketList.deleteKeep": "Keep item",
  "trips.plan.addAction": "Add plan",
  "trips.plan.editAction": "Edit plan",
  "trips.plan.addPrimaryAction": "Add plan item",
  "trips.plan.title": "Day {index} plan",
  "trips.plan.addDialogTitle": "Add plan item",
  "trips.plan.editDialogTitle": "Edit plan item",
  // Story 14.1: the activity dialog opened for a bucket-list idea (no day).
  "trips.plan.addIdeaDialogTitle": "Add idea",
  "trips.plan.editIdeaDialogTitle": "Edit idea",
  "trips.plan.itemsTitle": "Plan items",
  "trips.plan.empty": "No plan items yet.",
  "trips.plan.newItem": "New item",
  "trips.plan.addItem": "Add item",
  "trips.plan.editItem": "Edit item",
  // Story 6.24 AC6. `saveNew` ("Save item") and `saveUpdate` ("Update item") both became "OK", so
  // they are collapsed into one key rather than kept as two names for one word — the shape Story
  // 6.17 called a trap on `common.save`. Dialog-specific and not `common.ok` for that story's other
  // reason: a `common.` name invites the next dialog to inherit an OK button it never decided on.
  "trips.plan.save": "OK",
  // `trips.plan.deleteItem` ("Delete") left with it: Story 6.24 AC5 turned the footer's delete into
  // a trash glyph, and `deleteItemAria` below is the word it carries instead. The visible label had
  // exactly one reader and would otherwise sit here waiting to be picked up by a second.
  // Carries the activity's title because the accessible name now belongs to the whole card rather
  // than to a pencil sitting inside it: a timeline of eight cards all named "Edit plan item" tells a
  // screen-reader user nothing about which one they are on.
  "trips.plan.editItemAria": "Edit plan item: {title}",
  "trips.plan.deleteItemAria": "Delete plan item",
  "trips.plan.deleteConfirm": "Delete this plan item?",
  // Story 6.24 AC3a / EXPERIENCE.md.State Patterns → "Dismissing a dialog with unsaved input", and
  // Story 6.25 AC7, which carries the same pattern to nine more form dialogs.
  //
  // Only the body stays dialog-specific: it is the one line that can name the object it is about to
  // throw away ("this plan item"), which is what "names what goes" asks for. The title, the safe
  // answer and the discard action say the same three things on every surface, so they moved to
  // `common.discard.*` rather than being retyped ten times.
  "trips.plan.discardBody": "Your changes to this plan item will be discarded.",
  // Story 6.22. The activity dialog's four sections, in tab order. Kept short because four of them
  // share one 390px row: the German set ("Was", "Wann & Wo", "Kosten", "Medien & Links") is the
  // binding one and no label here may grow past its width.
  "trips.plan.tabsLabel": "Plan item sections",
  "trips.plan.tabWhat": "What",
  "trips.plan.tabWhenWhere": "When & where",
  "trips.plan.tabCost": "Cost",
  "trips.plan.tabMedia": "Media & links",
  // The tab's accessible name when one of its fields is in error, so the marker is not a
  // sighted-only signal. The visible marker is a warning triangle, never colour alone.
  "trips.plan.tabWithErrors": "{label} (contains errors)",
  // AC1 says no tab holds a single control. The gallery only exists once the item has an id, so in
  // the add flow this tab would otherwise be one URL box: the line explains the absence instead of
  // showing an upload zone that cannot upload.
  "trips.plan.galleryAfterSave": "You can add photos once this plan item is saved.",
  "trips.plan.documentsAfterSave": "You can add documents once this plan item is saved.",
  "trips.plan.contentLabel": "Plan notes",
  "trips.plan.contentHelper": "Add notes for this day.",
  "trips.plan.editorLoading": "Loading editor...",
  "trips.plan.toolbarBold": "Bold",
  "trips.plan.toolbarItalic": "Italic",
  "trips.plan.toolbarBulletList": "Bullets",
  "trips.plan.toolbarLink": "Link",
  "trips.plan.toolbarImage": "Image",
  "trips.plan.toolbarLinkPrompt": "Enter a link URL",
  "trips.plan.toolbarImagePrompt": "Enter an image URL",
  "trips.plan.inlineImageAlt": "Plan image",
  "trips.plan.titleLabel": "Title",
  "trips.plan.titleHelper": "Required short title (max 120 characters)",
  // Story 6.18 deleted `fromTimeHelper` / `toTimeHelper`. They read "Required start time (HH:mm)"
  // and had no reader in `src/` — dead hints for a free-text field these two labels stopped
  // belonging to when the day-plan dialog went native `type="time"`.
  "trips.plan.fromTimeLabel": "From",
  "trips.plan.toTimeLabel": "To",
  "trips.plan.costLabel": "Cost",
  "trips.plan.costHelper": "Optional amount (e.g. 10.00 or 10,00)",
  "trips.plan.costInvalid": "Enter an amount like 10.00 or 10,00 — at most 2 decimals",
  "trips.plan.linkLabel": "Link",
  "trips.plan.linkHelper": "Optional external link",
  "trips.plan.linkOpen": "Open link",
  "trips.plan.noLink": "No link",
  "trips.plan.previewFallback": "Plan item",
  "trips.plan.loading": "Loading plan items...",
  "trips.plan.initError": "Unable to initialize plan editor. Please refresh.",
  "trips.plan.loadError": "Unable to load plan items.",
  "trips.plan.saveError": "Plan item update failed. Please try again.",
  // Story 11.2. "Move up" must match Story 11.3's menu item when it ships.
  "trips.plan.dayChangedConflict": "The day was just changed. Please save again.",
  "trips.plan.untitledActivity": "Untitled activity",
  // Story 11.3: an activity's overflow menu and the reorder refusals.
  "trips.plan.moveUp": "Move up",
  "trips.plan.moveDown": "Move down",
  "trips.plan.itemActionsAria": "More actions for {title}",
  "trips.plan.itemActionsMenu": "Plan item actions",
  "trips.plan.reorderStale": "The day was just changed – the order was not changed.",
  "trips.plan.reorderUnavailable": "This activity cannot be moved here. The view has been refreshed.",
  "trips.plan.reorderError": "Could not change the order – please try again.",
  // Story 14.2: *Park* in the same menu moves the activity to the bucket list, and its refusals.
  "trips.plan.parkAction": "Park",
  "trips.plan.fixedOrderHint": "Fixed time — its place follows from the time",
  "trips.plan.insertAfter": "Insert after",
  "trips.plan.insertAtEnd": "At the end",
  "trips.plan.insertAfterOption": "{title} · {range}",
  "trips.plan.parkStale": "The day was just changed – the activity was not parked.",
  "trips.plan.parkError": "Could not be parked – please try again.",
  "trips.plan.deleteError": "Plan item removal failed. Please try again.",
  "trips.plan.editItemMissing": "Missing plan item to edit.",
  "trips.plan.scheduleModeLabel": "Scheduling",
  "trips.plan.scheduleModeFlexible": "Flexible",
  "trips.plan.scheduleModeFixed": "Fixed time",
  "trips.plan.durationHoursLabel": "Duration (h)",
  "trips.plan.durationMinutesLabel": "Duration (min)",
  "trips.plan.durationEmptyHint": "Leave empty for 15 min",
  "trips.plan.durationTooShort": "At least 5 minutes.",
  "trips.plan.durationInvalid": "Please enter a valid duration.",
  "trips.plan.durationTooLong": "At most 23 h 59 min.",
  "trips.plan.fixedEndKindEnd": "End",
  "trips.plan.fixedEndKindDuration": "Duration",
  "trips.plan.fixedEndsAfterMidnight": "Ends after midnight.",
  "trips.plan.expectedTimes": "Expected {range}",
  "trips.plan.expectedAfterSave": "calculated after saving",
  // Story 11.1: the `action-notice` after a change with side effects. The singular is its own key, as
  // every count-bearing string here is - `formatMessage` has no plural support.
  // Story 11.3: a reorder's summary leads with this.
  "trips.dayChange.reordered": "Order changed",
  // Story 14.1: "+" moved a bucket-list idea onto the day.
  "trips.dayChange.scheduled": "\"{title}\" scheduled",
  // Story 14.2: *Park* moved the activity off the day into the bucket list.
  "trips.dayChange.parked": "\"{title}\" parked",
  // Story 14.1: an activity's duration as the bucket-list row's meta line shows it.
  "trips.duration.hours": "{hours} h",
  "trips.duration.minutes": "{minutes} min",
  "trips.duration.hoursMinutes": "{hours} h {minutes} min",
  "trips.dayChange.itemsMovedOne": "1 activity moved",
  "trips.dayChange.itemsMoved": "{count} activities moved",
  "trips.dayChange.itemsMovedOnDayOne": "1 activity moved on day {day}",
  "trips.dayChange.itemsMovedOnDay": "{count} activities moved on day {day}",
  "trips.dayChange.legsRemovedOne": "1 travel leg removed",
  "trips.dayChange.legsRemoved": "{count} travel legs removed",
  "trips.dayChange.activitiesAddedOne": "1 activity added",
  "trips.dayChange.suggestionsParked": "{count} parked",
  "trips.dayChange.suggestionsParkedOne": "1 parked",
  "trips.dayChange.activitiesAdded": "{count} activities added",
  "trips.dayChange.activitiesAndLegsAdded": "{activities} and {legs} added",
  "trips.dayChange.activityCountOne": "1 activity",
  "trips.dayChange.activityCount": "{count} activities",
  "trips.dayChange.legCountOne": "1 travel leg",
  "trips.dayChange.legCount": "{count} travel legs",
  "trips.dayChange.undo": "Undo",
  "trips.dayChange.dismiss": "Dismiss notice",
  "trips.dayChange.undoStale": "The day has changed since – this change can no longer be undone.",
  "trips.dayChange.undoError": "Undo failed – please try again.",
  "trips.dayChange.undoUnavailable": "This change can no longer be undone.",
  // Story 15.4: the KI/AI badge on entries the connector created or changed. Never names the assistant.
  "trips.aiBadge.label": "AI",
  "trips.aiBadge.tooltip": "Created or changed by AI",
  // Story 15.4: the day view's notice listing the connector's changes not yet undone.
  "trips.aiChanges.title": "AI changed this day",
  "trips.aiChanges.count": "{count} changes",
  "trips.aiChanges.countOne": "1 change",
  "trips.aiChanges.expand": "Show AI changes",
  "trips.aiChanges.collapse": "Hide AI changes",
  "trips.aiChanges.created": "“{title}” added",
  "trips.aiChanges.updated": "“{title}” changed",
  "trips.aiChanges.deleted": "“{title}” deleted",
  "trips.aiChanges.moved": "“{title}” moved",
  "trips.aiChanges.parked": "“{title}” parked",
  "trips.aiChanges.scheduled": "“{title}” scheduled",
  "trips.aiChanges.planAppended": "Day plan added: {title}",
  "trips.aiChanges.planReplaced": "Day plan replaced: {title}",
  "trips.aiChanges.stayCreated": "Stay added: {title}",
  "trips.aiChanges.stayUpdated": "Stay changed: {title}",
  "trips.aiChanges.stayDeleted": "Stay deleted: {title}",
  "trips.aiChanges.legCreated": "Leg added: {title}",
  "trips.aiChanges.legUpdated": "Leg changed: {title}",
  "trips.aiChanges.legDeleted": "Leg deleted: {title}",
  "trips.aiChanges.fileAttached": "File attached: {title}",
  "trips.aiChanges.fileDeleted": "File deleted: {title}",
  "trips.aiChanges.dayNoteChanged": "Day note changed: {title}",
  "trips.aiChanges.dayImageSet": "Day picture set: {title}",
  "trips.aiChanges.dayImageRemoved": "Day picture removed: {title}",
  // Story 16.4. The packing list page's notice.
  "trips.aiChanges.packingTitle": "AI changed the packing list",
  "trips.aiChanges.packingAdded": "Added to the packing list: {title}",
  "trips.aiChanges.packingUpdated": "Packing item changed: {title}",
  "trips.aiChanges.packingDeleted": "Packing item deleted: {title}",
  "trips.aiChanges.packingStale": "The packing list has changed since; this change can no longer be undone.",
  "trips.aiChanges.undo": "Undo",
  "trips.aiChanges.stale": "The day has changed since; this change can no longer be undone.",
  "trips.aiChanges.unavailable": "This change can no longer be undone.",
  "trips.aiChanges.error": "Undo failed – please try again.",
  "trips.aiChanges.acknowledge": "OK",
  "trips.aiChanges.acknowledgeLabel": "OK – confirm the AI changes as seen",
  "trips.aiChanges.acknowledgeError": "Confirming failed – please try again.",
  "trips.dayChange.planConflict": "{title} starts at {start}, reachable only at {reachable}",
  "trips.planConflict.lateBy": "Reachable only at {reachable} ({late} late)",
  "trips.planConflict.overflow": "No longer fits in the day",
  "trips.planConflict.dayBadge": "The plan doesn't work out · {count}",
  // Story 12.3. The AI day-suggestion dialog. Plurals use singular twin keys (`resultsOne`, `selectedOne`).
  "trips.suggestions.openAction": "Find ideas",
  "trips.suggestions.dialogTitle": "Ideas for the day",
  "trips.suggestions.startLabel": "Start",
  "trips.suggestions.endLabel": "End",
  "trips.suggestions.startTripFallback": "The trip's starting point",
  "trips.suggestions.endNone": "No stay",
  "trips.suggestions.promptLabel": "What would you like to do today?",
  "trips.suggestions.promptRequired": "Say briefly what you would like to do.",
  "trips.suggestions.modeLabel": "Getting around",
  "trips.suggestions.modeCar": "Car",
  "trips.suggestions.modeWalking": "On foot",
  "trips.suggestions.modeCycling": "Bike",
  "trips.suggestions.search": "Search",
  "trips.suggestions.searching": "Searching …",
  "trips.suggestions.searchingHint": "This can take up to a minute.",
  "trips.suggestions.resultsOne": "1 idea found",
  "trips.suggestions.results": "{count} ideas found",
  "trips.suggestions.selectedNone": "Nothing selected yet",
  "trips.suggestions.selectedOne": "1 selected",
  "trips.suggestions.selected": "{count} selected",
  "trips.suggestions.apply": "Add ({count})",
  "trips.suggestions.unverified": "Location not confirmed",
  "trips.suggestions.imageAlt": "Photo of {title}, image {n} of {total}",
  "trips.suggestions.durationMinutes": "about {minutes} min",
  "trips.suggestions.durationHours": "about {hours} h",
  "trips.suggestions.discardBody": "Your selection will be lost.",
  "trips.suggestions.previewTitle": "This is how the day would look",
  "trips.suggestions.previewFrom": "From {origin}",
  "trips.suggestions.previewFromTripStart": "From the trip's starting point",
  "trips.suggestions.legSummary": "{minutes} min · {km} km",
  "trips.suggestions.legUnknown": "Travel time unknown",
  "trips.suggestions.legNotSaved": "not counted and not saved as a leg",
  "trips.suggestions.errorDayNotFound": "This day no longer exists.",
  "trips.suggestions.untimed": "no time",
  "trips.suggestions.overflowWarning": "This runs past midnight. Whatever no longer fits is added without a time.",
  "trips.suggestions.routingUnavailable": "Travel times could not be calculated just now. The activities will be added without travel legs.",
  "trips.suggestions.back": "Back to the selection",
  "trips.suggestions.confirmApply": "Add",
  "trips.suggestions.parkChoiceLabel": "Schedule or park: {title}",
  "trips.suggestions.choiceSchedule": "Schedule",
  "trips.suggestions.choicePark": "Park",
  "trips.suggestions.applySplit": "Schedule {scheduled} · park {parked}",
  "trips.suggestions.applyParkedOnly": "Park {count}",
  "trips.suggestions.previewParkedTitle": "Goes to the bucket list",
  "trips.suggestions.planChanged": "The day changed in the meantime. The preview has been recalculated.",
  "trips.suggestions.errorFailed": "No ideas could be found just now. Please try again later.",
  "trips.suggestions.errorLimit": "You have used all of today's searches. Try again tomorrow.",
  "trips.suggestions.errorUnavailable": "Idea search is not set up right now.",
  "trips.payments.title": "Payment schedule",
  "trips.payments.payAllNow": "Pay all now",
  "trips.payments.split": "Split into multiple payments",
  "trips.payments.amountLabel": "Amount",
  "trips.payments.dateLabel": "Due date",
  "trips.payments.addAction": "Add payment",
  "trips.payments.removeAction": "Remove",
  "trips.payments.sumMismatch": "Payments must add up to the total cost",
  "trips.payments.dateRequired": "Payment date is required",
  "trips.payments.amountRequired": "Payment amount is required",
  "trips.payments.amountInvalid": "Enter a valid amount",
  "trips.payments.minRows": "Add at least two payments for a split schedule",
  "trips.payments.costRequired": "Enter a total cost before adding payments",
  /*
    Story 10.1. `trips.payments.sumMismatch` is deliberately reused for the entered-currency mismatch
    rather than duplicated: its text is currency-neutral and already correct against the numbers the
    user typed, which is the only pair those figures are ever compared as.
  */
  "trips.money.currencyLabel": "Currency",
  "trips.money.convertedCaption": "≈ {value}",
  "trips.money.rateUnavailable": "Exchange rates are unavailable - enter the price in euros.",
  /*
    Story 10.1 review. The blocking half of AC9, for the one case where degrading to euros would
    destroy data rather than merely offer less: an entry that is *already* priced in a foreign
    currency. Falling through to the euro path there rewrites a stored `costCents` with the typed
    foreign number and nulls the receipt that explained it. A new entry has nothing to lose and still
    degrades silently - this string is never shown for one.
  */
  "trips.money.rateRequired": "The price cannot be saved without an exchange rate. Try again in a moment, or switch the currency to EUR.",
  "trips.money.rateDateCaption": "Rate of {date}",
  /*
    Story 10.2. The conversion receipt beneath a euro figure on the read surfaces, and the inverse of
    `convertedCaption` above: that one shows the euro equivalent of a foreign amount being typed into
    a dialog, this one shows the foreign original that a stored euro figure came from. Sharing one key
    across the two directions would freeze both wordings together, so they stay apart.

    Kept to the two values the AC names - amount and rate. `costRateDate` deliberately stays in the
    dialog: a third figure on a 290px card is the layout risk, and the date is one dialog-open away.

    Code review of Story 10.2 added the `/EUR`. The stored rate is ECB's *units of foreign currency
    per one euro*, so the reader has to divide - and "200.00 NZD at 1.8563" reads at least as easily
    as an instruction to multiply, which yields EUR 371.26 and the conclusion that the stored figure
    is wrong. The dialogs carry a currency selector and a rate-date caption to place the number; the
    read surfaces and the printed sheet carry neither. `/EUR` names the denominator in four
    characters, which is what keeps the literal wording inside the width ceiling below.
  */
  "trips.money.originalCaption": "{amount} at {rate}/EUR",
  "trips.stay.copyPreviousAction": "Copy previous night",
  // Story 6.13: the stay cards are their own edit target, so these name the stretched overlay rather
  // than a visible button. Add and edit are separate strings on purpose - an empty accommodation card
  // and a filled one are indistinguishable to a screen reader once the name is all it has.
  "trips.stay.editPreviousNightAria": "Edit previous-night accommodation: {title}",
  "trips.stay.addPreviousNightAria": "Add previous-night accommodation",
  "trips.stay.editCurrentNightAria": "Edit current-night accommodation: {title}",
  "trips.stay.addCurrentNightAria": "Add current-night accommodation",
  "trips.stay.addTitle": "Add stay",
  "trips.stay.editTitle": "Edit stay",
  "trips.stay.nameLabel": "Stay name",
  "trips.stay.statusLabel": "Status",
  "trips.stay.statusPlanned": "Planned",
  "trips.stay.statusBooked": "Booked",
  "trips.stay.costLabel": "Cost",
  "trips.stay.costHelper": "Optional amount (e.g. 10.00 or 10,00)",
  "trips.stay.costInvalid": "Enter an amount like 10.00 or 10,00 — at most 2 decimals",
  "trips.stay.costTooHigh": "Cost is too high",
  "trips.stay.linkLabel": "Link",
  "trips.stay.linkHelper": "Optional booking link",
  "trips.stay.linkInvalid": "Enter a valid http(s) link",
  "trips.stay.checkInLabel": "Check-in time",
  "trips.stay.checkOutLabel": "Check-out time",
  "trips.stay.timeInvalid": "Enter time as HH:mm",
  "trips.stay.linkOpen": "Open link",
  "trips.stay.notesLabel": "Notes",
  "trips.stay.save": "Save stay",
  "trips.stay.delete": "Remove stay",
  "trips.stay.initError": "Unable to initialize stay editor. Please refresh.",
  "trips.stay.error": "Stay update failed. Please try again.",
  "trips.stay.deleteError": "Stay removal failed. Please try again.",
  "trips.stay.nameRequired": "Stay name is required",
  // Story 6.26 — see the note on the German side for why these are not shared with `trips.plan.*`.
  "trips.stay.tabsLabel": "Stay sections",
  "trips.stay.tabBasics": "Basics",
  "trips.stay.tabCost": "Cost",
  "trips.stay.tabPlace": "Place & notes",
  "trips.stay.tabMedia": "Media & links",
  "trips.stay.tabWithErrors": "{label} (contains errors)",
  "trips.stay.galleryAfterSave": "You can add photos once this stay is saved.",
  "trips.stay.documentsAfterSave": "You can add documents once this stay is saved.",
  "trips.gallery.title": "Image gallery",
  "trips.gallery.uploadAction": "Upload",
  "trips.gallery.moveUp": "Up",
  "trips.gallery.moveDown": "Down",
  "trips.gallery.selectedFiles": "{count} file(s) selected",
  "trips.gallery.empty": "No images yet.",
  // Dialog photo previews are meaning-bearing, not decorative (DESIGN.md.Photo Alt-Text), and each
  // remove button needs a name unique within its dialog — hence the index rather than a shared string.
  "trips.gallery.imageAlt": "Image {index} of {total}",
  "trips.gallery.removeImage": "Remove image {index} of {total}",
  "trips.gallery.uploadZoneTitle": "Choose photos",
  // Story 6.12: the shared fullscreen viewer and the two thumbnail strips that open it. The position
  // line inside the viewer reuses `trips.gallery.imageAlt` rather than restating "{index} of {total}".
  // This one is read aloud rather than seen — it is the `+N` control's only accessible name — so it
  // takes the codebase's singular-twin treatment rather than a written-out "(s)" a screen reader
  // would spell out. `formatMessage` has no plural support.
  "trips.gallery.showMoreImages": "Show {count} more photos",
  "trips.gallery.showMoreImagesOne": "Show 1 more photo",
  "trips.gallery.viewer.title": "Photo viewer",
  "trips.gallery.viewer.close": "Close photo viewer",
  "trips.gallery.viewer.previous": "Previous photo",
  "trips.gallery.viewer.next": "Next photo",
  // Story 9.1 — documents on stays and activities. A namespace of its own, sitting beside
  // `trips.gallery.*` because the two are the same gesture on the same tab, and separate from it
  // because they are not the same thing: a photo is one of the trip's photographs and a document is a
  // ticket or a booking confirmation. Story 6.26 Task 5 rules on this — two surfaces that group
  // different things get their own keys, even where the English happens to coincide with the
  // gallery's (`uploadAction`, `selectedFiles`) or with `trips.image.unsupportedFormat`. Sharing them
  // would mean one wording change to the photo field silently rewording the document field, and it is
  // AC2's "visibly distinct label" that would be lost first.
  "trips.documents.title": "Documents",
  "trips.documents.uploadZoneTitle": "Choose documents",
  // States both ceilings the routes enforce, because a rejected 12 MB upload is a worse way to learn
  // the limit than reading it. Wired to the file input as `aria-describedby`, never sighted-only.
  "trips.documents.uploadZoneHint": "PDF, JPEG, PNG or WebP, up to 10 MB each",
  "trips.documents.selectedFiles": "{count} file(s) selected",
  "trips.documents.empty": "No documents yet.",
  "trips.documents.uploadAction": "Upload",
  "trips.documents.removeDocument": "Remove document {index} of {total}",
  // The chip's accessible name. Two documents on one entry may share a file name — the unique index
  // is on `sortOrder`, not on the name — so the position is part of the name rather than decoration:
  // without it a card with two "Ticket.pdf" chips offers a screen-reader user two identical links,
  // which is the defect Story 5.11's review found on two comboboxes. The *visible* label stays the
  // bare name; this string is what `aria-label` overrides it with.
  "trips.documents.openDocument": "Open {name} ({index} of {total})",
  // Story 17.5: the document viewer on iPhone and iPad.
  "documents.viewer.label": "Document {name}",
  "documents.viewer.loading": "Loading the document …",
  "documents.viewer.share": "Share",
  "documents.viewer.loadFailed": "The document could not be loaded.",
  "documents.viewer.cannotShow": "This document cannot be shown here.",
  "documents.viewer.page": "Page {index} of {total}",
  "documents.viewer.pageFailed": "This page cannot be shown.",
  "documents.viewer.notStored": "This document is no longer saved offline.",
  "documents.viewer.tapAgain": "Tap again to share",
  "documents.viewer.shareFailed": "This document cannot be shared here.",
  // The `+N` control's only accessible name, read aloud rather than seen, so it takes the codebase's
  // singular-twin treatment rather than a written-out "(s)" a screen reader would spell out.
  // `formatMessage` has no plural support — see the note on `trips.gallery.showMoreImages`.
  "trips.documents.showMoreDocuments": "Show {count} more documents",
  "trips.documents.showMoreDocumentsOne": "Show 1 more document",
  "trips.documents.overflowTitle": "All documents",
  "trips.documents.unsupportedFormat": "Unsupported document format. Please choose a PDF, JPEG, PNG, or WebP file.",
  "trips.documents.limitReached": "Up to 10 documents per entry.",
  "trips.documents.uploadError": "Document upload failed. Please try again.",
  "trips.documents.deleteError": "Document removal failed. Please try again.",
  // Story 9.2's day-menu entry and its three outcomes. "Packet" rather than "PDF" because what the
  // traveller gets is one file containing the day's tickets, and naming the format says nothing about
  // that; the printed sheet's appendix uses the same word to point here.
  "trips.documents.packetAction": "Download document packet",
  "trips.documents.packetPending": "Building packet…",
  "trips.documents.packetTooMany": "This day has too many documents for one packet. Remove a few and try again.",
  // Deliberately not `trips.detail.notFoundBody`, which the route's own `no_documents` code exists to
  // keep this case away from: a traveller told the trip does not exist, when the day simply has no
  // tickets on it, goes looking in the wrong place.
  "trips.documents.packetEmpty": "This day has no documents to package.",
  "trips.documents.packetError": "Document packet could not be created. Please try again.",
  "trips.dayEmail.action": "Send by email",
  "trips.dayEmail.pending": "Sending…",
  "trips.dayEmail.sent": "The day plan was sent to {address}.",
  "trips.dayEmail.sentWithoutDocuments": "The day plan was sent to {address}, without the documents: they are too large for email. Download them on the day page.",
  "trips.dayEmail.failed": "The email could not be sent. Please try again.",
  "trips.dayEmail.subject": "Day plan: {trip}, {date}",
  "trips.dayEmail.intro": "Your day plan, to read offline.",
  "trips.dayEmail.openDay": "Open this day in TravelPlan",
  "trips.dayEmail.documentsAttached": "The day's documents are attached as one PDF.",
  "trips.dayEmail.documentsTooLarge": "The day's documents were too large for email. You can download them on the day page via the link.",
  "trips.dayEmail.documentsNone": "This day has no documents.",
  // DW-230. The five strings drawn *inside* the packet PDF, on the label page that precedes every
  // document. They used to be literals in `packetPdf.ts`, so a German user reached a fully translated menu
  // item and got an English packet — and the printed sheet beside it was English too, which is why the two
  // halves are fixed together rather than one at a time.
  //
  // **Every value here must survive `toWinAnsiText` unchanged, and `i18nDictionaries.test.ts` asserts it.**
  // The packet draws with `StandardFonts.Helvetica`, which *throws at draw time* on anything outside
  // WinAnsi — so a typographic ellipsis or a curly quote written into one of these keys would take down
  // the whole packet from the very page that exists to report a failure. German umlauts are inside the
  // sanitiser's Latin-1 range and are fine; `…`, `—` and `„ “` are not. Use plain ASCII punctuation.
  "trips.documents.packetLabelHeading": "DOCUMENT",
  "trips.documents.packetLabelHeadingFailed": "DOCUMENT NOT INCLUDED",
  "trips.documents.packetLabelUnavailable":
    "This document could not be included in this packet. Open it from the app to view it.",
  // The second line of defence: what a label page is named when drawing it with the document's own entry
  // label and file name has itself thrown. A group named only by its position still beats a 500.
  "trips.documents.packetLabelUnknownEntry": "Document",
  "trips.documents.packetLabelUnknownFile": "unnamed file",
  "trips.location.latLabel": "Latitude",
  "trips.location.lngLabel": "Longitude",
  "trips.location.searchLabel": "Search place",
  // Story 6.28 AC3. The helper on all five place fields, and the only place the separator rule can be
  // stated before it is needed. It names the latitude-first order because the parser deliberately does
  // not guess at a swapped pair (two valid latitudes are indistinguishable), and it shows both accepted
  // spellings — the dot form and the German comma form with a semicolon between the halves.
  //
  // The trip-create form's own helper key ("Search and select a place") was deleted in favour of this
  // one: it said less, on two of the same five fields. See `i18nDictionaries.test.ts` for the full list
  // of seven keys Story 6.28 removed and why each went.
  "trips.location.searchHelper": "Place name, or coordinates — latitude first: 48.8584, 2.2945 (or 48,8584; 2,2945)",
  "trips.location.searchAction": "Find",
  "trips.location.clearAction": "Clear",
  // Story 6.28 review. This said "Enter a place name to search" on a field that, one row below, states in
  // its own helper text that it also takes coordinates and a Maps link — the empty-field message must not
  // contradict the helper it sits under. `searchLabel` above is deliberately untouched: "Search place" is
  // still what the box does, and several suites resolve their controls through it.
  "trips.location.searchRequired": "Enter a place name, coordinates or a Maps link",
  "trips.location.lookupError": "Location lookup failed. Please try again.",
  "trips.location.noResult": "No matching place found",
  "trips.location.noCoordinates": "No coordinates selected",
  // Story 6.28 AC3's refusal. It names what to type instead rather than only saying "invalid": the input
  // that reaches this message is `48,8584,2,2945`, which has two readings and no way to choose, so the
  // only useful answer is the spelling that has one.
  "trips.location.coordinatesAmbiguous": "Coordinates unclear. Write 48.8584, 2.2945 or 48,8584; 2,2945.",
  // Story 6.28 AC5. `{count}` because a heading over a list of choices has to say how many there are;
  // `formatMessage` has no plural support, and this string is grammatical for every count.
  "trips.location.resultsLabel": "Select a place ({count})",
  // The activity and stay dialogs' save paths: a candidate list the user has not answered yet stops the
  // save. (Story 14.1 removed the bucket list's own form, which used to reach it from a silent lookup.)
  "trips.location.selectRequired": "Select one of the places found.",
  // Already worded for AC4 before this story existed, and reused as-is: `parseLocationInput` checks the
  // latitude first, so exactly one of the two is ever shown.
  "trips.location.latInvalid": "Latitude must be between -90 and 90",
  "trips.location.lngInvalid": "Longitude must be between -180 and 180",
  // Story 5.8. A `users.` namespace of its own rather than a `trips.` sub-key: the surface is not
  // scoped to a trip, and reading it under `trips.` would suggest it is.
  "users.registered.title": "Registered users",
  "users.registered.subtitle": "Every account in TravelPlan",
  "users.registered.countLabel": "Accounts ({count})",
  "users.registered.empty": "No accounts registered yet.",
  "users.registered.loadError": "Unable to load registered users. Please refresh.",
  "users.registered.forbidden": "Only trip owners can view registered users.",
  // Story 8.7. The AI usage page (/admin/ai-usage).
  "admin.aiUsage.title": "AI usage",
  "admin.aiUsage.subtitle": "What the AI day searches consumed, month by month",
  "admin.aiUsage.monthLabel": "Month",
  "admin.aiUsage.searches": "Searches",
  "admin.aiUsage.failedCount": "{count} failed",
  "admin.aiUsage.estimatedCost": "Estimated cost",
  "admin.aiUsage.costPerSearch": "Per search",
  "admin.aiUsage.cacheReadShare": "Read from cache",
  "admin.aiUsage.webSearches": "Web searches",
  "admin.aiUsage.tokensHeading": "Tokens",
  "admin.aiUsage.tokenKind": "Kind",
  "admin.aiUsage.tokenCount": "Tokens",
  "admin.aiUsage.inputTokens": "Input",
  "admin.aiUsage.cacheWriteTokens": "Written to cache",
  "admin.aiUsage.cacheReadTokens": "Read from cache",
  "admin.aiUsage.outputTokens": "Output",
  "admin.aiUsage.perUserHeading": "By account",
  "admin.aiUsage.account": "Account",
  "admin.aiUsage.deletedAccount": "Deleted account",
  "admin.aiUsage.empty": "No AI searches in this month.",
  "admin.aiUsage.loadError": "Unable to load AI usage. Please refresh.",
  "admin.aiUsage.forbidden": "AI usage is only available to administrators.",
  "admin.aiUsage.estimateNote": "An estimate from the recorded token counts and Anthropic's list prices, in US dollars. The Anthropic console shows the actual bill.",
  "admin.aiUsage.unpricedModel": "The estimate is incomplete: there is no price for model {model}, so its searches are counted but not priced.",
  "admin.aiUsage.notAvailable": "–",
  "admin.aiUsage.costIncomplete": "Incomplete: some searches have no price",
  // Story 5.10. An `admin.` namespace rather than more `users.registered.*`, because the two surfaces are
  // deliberately kept apart: `/users` stays the read-only list Story 5.8 built for trip owners deciding
  // whom to invite, and this is the administration of accounts, behind `ADMIN`. Sharing a key prefix would
  // invite the next reader to share a component.
  "admin.users.title": "User administration",
  "admin.users.subtitle": "Every account, and what each one can reach",
  "admin.users.countLabel": "Accounts ({count})",
  "admin.users.empty": "No accounts registered yet.",
  "admin.users.loadError": "Unable to load accounts. Please refresh.",
  "admin.users.forbidden": "Only administrators can manage accounts.",
  // AC3's vocabulary, and the two words the whole surface turns on. "Owns" is `Trip.userId`; "Shared" is a
  // `TripMember` row. They are two different relations and must not collapse into one word - only the
  // first blocks a deletion, and only the second can be detached.
  "admin.users.ownsLabel": "Owns",
  // Renamed from `reachesNothing` in review of 5.11, and re-worded with it. That key answered for
  // BOTH relations ("No trips") and was rendered only when both were empty — which, once the shares
  // section started always speaking for itself, made such an account say so twice in two nouns. This
  // one answers for ownership alone, so it has to name ownership.
  "admin.users.ownsNothing": "Owns no trips",
  "admin.users.youBadge": "You",
  "admin.users.adminBadge": "Admin",
  "admin.users.roleVIEWER": "Viewer",
  "admin.users.roleCONTRIBUTOR": "Contributor",
  // Create
  "admin.users.create.action": "Add account",
  "admin.users.create.title": "Add account",
  "admin.users.create.emailLabel": "Email",
  "admin.users.create.passwordLabel": "Temporary password",
  "admin.users.create.passwordHelper": "The account must change it on first sign-in.",
  "admin.users.create.submit": "OK",
  "admin.users.create.error": "Unable to create the account.",
  "admin.users.create.emailExists": "An account already exists for this email.",
  // The two rules the server enforces, said in the field rather than left to a red box with no words.
  // `passwordRule` covers both ends because `passwordSchema` is 8-72 and a caller who trips either needs
  // the same sentence.
  "admin.users.create.emailRequired": "An email address is required.",
  "admin.users.create.passwordRule": "Between 8 and 72 characters.",
  // The server's `validation_error`, which is reachable even with the client rules above - a malformed
  // address the browser accepts and `normalizedEmailSchema` does not, for one.
  "admin.users.create.validationError": "Check the email address and the password, then try again.",
  // Grant and revoke (AC8a)
  "admin.users.grantAdmin": "Make administrator",
  "admin.users.revokeAdmin": "Remove administrator",
  "admin.users.roleError": "Unable to change the role.",
  "admin.users.lastAdmin": "At least one administrator must remain.",
  // Attach and detach (AC5, AC6)
  "admin.users.attach.action": "Add to trip",
  "admin.users.attach.title": "Add {email} to a trip",
  "admin.users.attach.tripLabel": "Trip",
  "admin.users.attach.roleLabel": "Role",
  "admin.users.attach.submit": "OK",
  "admin.users.attach.noTrips": "There are no trips to add anybody to yet.",
  "admin.users.attach.error": "Unable to update the membership.",
  "admin.users.attach.tripOwner": "This account already owns that trip.",
  // The routes return `not_found` and `trip_not_found` as two codes deliberately, because which of the two
  // is gone is the difference between reloading the list and picking another trip. Two strings, so the
  // distinction survives to the person who has to act on it.
  "admin.users.attach.tripNotFound": "That trip no longer exists. Reload the list.",
  "admin.users.attach.userNotFound": "That account no longer exists. Reload the list.",
  // Marks a trip the account is already a member of, so the picker cannot change a role without saying
  // which role it is changing.
  "admin.users.attach.currentRole": "currently {role}",
  // The accessible name, which has to name the trip: a row with two memberships otherwise renders two
  // buttons with identical names, indistinguishable to a screen reader and to `getByRole`.
  //
  // Story 5.11: `detach.action` ("Remove from trip") was this control's *visible* label as a text button.
  // It is a trash glyph now, so this key is both its accessible name and its tooltip, and the visible
  // label has no reader left - deleted from both dictionaries rather than kept for a control that is gone.
  "admin.users.detach.actionFor": "Remove {email} from {trip}",
  "admin.users.detach.error": "Unable to remove the membership.",
  "admin.users.detach.notFound": "That membership no longer exists. Reload the list.",
  // Story 5.11. Removing a share is confirmed now - see the component for why that reverses the earlier
  // reversibility argument. The safe half names what it preserves in the same noun as its neighbour
  // (Story 6.25 AC3), so "Keep share" beside "Remove share".
  "admin.users.detach.confirmTitle": "Remove share",
  "admin.users.detach.confirmBody": "{email} loses access to {trip}. The trip itself is unchanged.",
  "admin.users.detach.confirm": "Remove share",
  "admin.users.detach.keep": "Keep share",
  // Story 5.11. The row's overflow trigger. Named per account for exactly the reason `detach.actionFor`
  // is: a list renders one per row, and three controls called "More actions" cannot be told apart.
  "admin.users.rowMenuFor": "More actions for {email}",
  // The shares section under each account. A different word from `sharedLabel` ("Shared with") on
  // purpose: that one prefixes a relation, this one titles a table.
  "admin.users.sharesLabel": "Shares",
  "admin.users.sharesEmpty": "No shares",
  "admin.users.sharesTripColumn": "Trip",
  "admin.users.sharesRoleColumn": "Role",
  // The trash column has no visible header - the glyphs name themselves - but the column still needs one
  // for anyone reading the table by its structure.
  "admin.users.sharesActionColumn": "Action",
  // Names the per-row select. The column header alone would name every select on the page "Role".
  // AC7, restored in review: the account belongs in this name. `roleToggleFor` carried it, this key
  // replaced that one and named only the trip, and two accounts sharing one trip then rendered two
  // comboboxes with the same accessible name — the exact defect 5.10's review added the email for.
  "admin.users.roleForTrip": "Role for {trip} ({email})",
  // The table's own accessible name. The visible label stays the bare word for sighted readers; this
  // names which account's shares the table holds, because one page renders one table per account.
  "admin.users.sharesLabelFor": "Shares of {email}",
  // Delete (AC7). The safe half names what it preserves, per Story 6.25 AC3, and in the same noun as its
  // neighbour: "Keep account" beside "Delete account".
  "admin.users.delete.action": "Delete account",
  "admin.users.delete.title": "Delete account",
  // Says what deletion actually does, which the first wording did not: the account goes and its *access* to
  // trips shared with it goes, but those trips belong to somebody else and are untouched. The earlier
  // "along with every trip shared with them" read as though the trips were deleted too - the exact cascade
  // AC7's refusal exists to prevent, described in the one dialog where the fear of it lives, and by
  // collapsing ownership and membership into a single word that AC3 keeps apart everywhere else. The second
  // sentence is why an account owning trips never reaches this dialog at all.
  "admin.users.delete.body":
    "{email} loses its access to any trip shared with it. The trips themselves are not deleted — they belong to their owners. An account that owns trips cannot be deleted. This cannot be undone.",
  "admin.users.delete.confirm": "Delete account",
  "admin.users.delete.keep": "Keep account",
  "admin.users.delete.error": "Unable to delete the account.",
  // AC7's refusal, in the admin's own words. The trips are named rather than counted, because the point of
  // the message is that the admin can see what is in the way without going to look.
  "admin.users.delete.ownsTrips": "{email} owns these trips and cannot be deleted: {trips}",
  "admin.users.delete.selfDelete": "You cannot delete your own account here.",
  // Story 6.17 removed `common.save`. It was named as though it were shared and had exactly one
  // reader — the travel-segment dialog — whose button now says "OK". That value lives on
  // `trips.travelSegment.save` instead, so the next dialog needing a save button adds its own key
  // rather than inheriting an OK button from a `common.` name.
  //
  // Story 6.25 removed `common.cancel` for the opposite reason: it had eleven readers and every one
  // of them stopped needing it. Ten were form dialogs whose dismissal became the title-row `✕`; the
  // last two were destructive confirmations, where "Cancel" was the wrong word rather than a
  // redundant one — those now say what they keep ("Keep trip", "Keep entry"). A key with no readers
  // left is the `common.save` shape again, so it is deleted rather than left waiting to be picked up.
  "common.close": "Close",
  // Story 6.25 AC7. A `common.` name with **ten** readers, which is what the 6.17 note was actually
  // about: the trap is a shared-sounding name with one reader, not a shared name for a shared thing.
  // Every form dialog in the app asks this same question in these same three words when a `✕` would
  // otherwise throw typing away. Only the body varies, and that one stays per-dialog.
  "common.discard.title": "Discard changes?",
  "common.discard.body": "Your changes will be discarded.",
  "common.discard.confirm": "Discard changes",
  "common.discard.keep": "Keep editing",
  "oauth.consent.heroTitle": "Plan with your assistant.",
  "oauth.consent.heroSubtitle": "Your assistant reads and edits your trips for you, without ever seeing your password.",
  "oauth.consent.title": "Connect {client}?",
  "oauth.consent.subtitle": "Signed in as {email}",
  "oauth.consent.clientHost": "Client identity: {host}",
  "oauth.consent.redirectHost": "After you confirm, you continue to: {host}",
  "oauth.consent.permissionIntro": "This connection may:",
  "oauth.consent.permission": "Read and edit the trips you may plan",
  "oauth.consent.loopbackWarning": "This client only returns to a program on this computer. Allow it only if you just started the connection yourself, for example in Claude Code.",
  "oauth.consent.allow": "Allow",
  "oauth.consent.deny": "Deny",
  "oauth.consent.failed": "Your decision could not be sent. Please try again.",
  "oauth.error.title": "Connection not possible",
  "oauth.error.subtitle": "This connection request is invalid. Start the connection again from your assistant.",
  "oauth.error.invalid_client": "The requesting client could not be identified.",
  "oauth.error.client_not_allowed": "This client is not allowed to connect to TravelPlan.",
  "oauth.error.client_unavailable": "The client's details could not be loaded.",
  "oauth.error.invalid_redirect_uri": "The return address of this request is not registered for the client.",
  // Story 15.3. The account page and its *Connected apps* section.
  "account.title": "Account",
  "account.signedInAs": "Signed in as {email}",
  "account.connections.title": "Connected apps",
  "account.connections.subtitle": "Assistants that may read and edit your trips for you. Disconnecting one ends its access at once.",
  "account.connections.loadError": "Connected apps could not be loaded.",
  "account.connections.redirectHost": "Returns to: {host}",
  "account.connections.connectedAt": "Connected since {date}",
  "account.connections.lastUsed": "Last used: {date}",
  "account.connections.never": "Never",
  "account.connections.disconnect": "Disconnect",
  "account.connections.empty": "No apps are connected.",
  "account.connections.howTo": "To plan with Claude, add TravelPlan as a custom connector in Claude and use this URL:",
  "account.connections.copy": "Copy URL",
  "account.connections.copied": "Copied",
  "account.connections.confirm.title": "Disconnect {client}?",
  "account.connections.confirm.body": "{client} loses access to your trips immediately. To use it again, connect it anew from the assistant.",
  "account.connections.confirm.keep": "Cancel",
  "account.connections.confirm.confirm": "Disconnect",
  "account.connections.disconnectError": "The connection could not be disconnected. Please try again."
};

export default en;
