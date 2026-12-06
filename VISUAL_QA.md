# Final local visual QA

From the ZIP's VehicleDB/site directory, start the populated Docker API as described in README.md, then run `npm run check:live` and `npm run serve:live`. Open http://localhost:8080/ with DevTools Console and Network visible.

- [ ] Confirm **Live API** and the coverage counts. Inspect 20 successful catalog requests, 19 with 100 records and one with 83. Select the fourth example, `make:ford year:2020+`, then clear the search.
- [ ] For the disputed pair below, inspect live GET detail requests for database IDs 805 and 806 and the POST /api/compare body containing both numeric IDs. Check filenames, worksheets, source rows, hashes and import-run IDs.
- [ ] With the live catalog loaded, temporarily block /api/compare in browser DevTools. Expect an error in the dialog. Unblock, close, then reopen to retry. Block page 2 of the catalog and reload. Expect **Workbook snapshot · Complete live catalog unavailable**, all 1,983 rows and working local comparisons. Unblock, reload, and verify **Live API**.
- [ ] Stop the live frontend with Ctrl+C. Run `npm run serve` or open the extracted index.html. Expect **Workbook snapshot**, no API requests and both disputed records. On Pages, also open the guides and tip preview from the project subpath.

- [ ] At desktop (1440px), tablet (768px), and phone (390px and 320px), verify
  readable navy/blue styling, visible hero car, readable text over the image,
  aligned cards, no clipped controls, and no horizontal page overflow. The
  hero must retain its concept-illustration label.
- [ ] Tab from the top: use “Skip to content”; check visible focus rings.
  On phone, open Menu, follow each link, and close it with Escape. Use 200%
  zoom and confirm the controls remain reachable.
- [ ] Choose Browse configurations: expect **1,983 configurations**, initially 24 cards. Show
  more: expect 48 cards and focus on the first newly loaded “View specs”.
  Open a brand/model, try every filter and sort, remove one filter, then
  reset. Transmission options should be exact workbook descriptions.
- [ ] Search `make:toyota model:camry year:2010 trim:se`. Find the **169 hp**
  and **179 hp** records. Each must show **DISPUTED**, the conflict notice,
  original workbook row **806** or **807**, and UNVERIFIED maintenance intervals.
  Ordinary records should show UNVERIFIED. Check a nonexistent search too.
- [ ] Select both disputed rows plus a third record. A fourth selection must
  be rejected with a message. Change the search; selections must persist.
  Remove one using its tray chip, select it again, and compare. Verify both
  horsepower values, statuses, source rows, and sideways table scrolling on
  phone. Clear selections; the tray should disappear.
- [ ] Open details and comparisons using the keyboard. Tab should stay within
  the dialog; Close and Escape should work, return focus to a usable control,
  and restore page scrolling. Scroll a long dialog: Close must stay reachable.
- [ ] Search/filter, reload, and confirm the URL restores the results. Try
  `?trans=Manual`: it should become a text query and return source matches.
- [ ] Open Maintenance, Engine parts, Resources, and an guide result for a manually entered oil-change query.
  Check tab arrow keys, difficulty/system filters, empty results, and source
  links. Guide content must remain labeled UNVERIFIED, without a numeric
  service interval presented as applicable to your vehicle. External link
  availability has not been checked during this offline pass.
- [ ] Open Tip preview from the footer. Fill required fields, change rating,
  and preview a note. Verify the selected rating, text, focus on the preview
  heading, and the statement that nothing is sent or saved.
- [ ] With the OS “Reduce motion” option on, check that hover/scroll movement
  is suppressed. Check the browser console for exceptions and missing assets.

Dataset checks already passed in Node: 1,983 records; 10 brands; 30 models;
1,981 UNVERIFIED; 2 DISPUTED; one horsepower-conflict group. This does not
mean the workbook specifications have been verified against manufacturers.
