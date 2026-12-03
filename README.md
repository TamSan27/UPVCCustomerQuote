# UPVC Vendor Quote

Quotations for UPVC windows, doors and partitions. Next.js 16, React 19, TypeScript, Tailwind CSS 4, MongoDB (Mongoose).

## Run

```bash
npm install
npm run dev        # starts the database and the app on http://127.0.0.1:3000
```

No MongoDB installation is needed: `npm run dev` starts a local one (downloaded on first run, so the first start needs internet) and keeps the data in `data/db`. **Back up that folder**, it holds your quotes.

To use your own server or MongoDB Atlas, put `MONGODB_URI=...` in `.env.local`.

For everyday use (faster): `npm run build` once, then `npm start`.

## Using it

1. **Rates & settings**: enter your real rates per sqft, GST %, company details, notes and terms. Do this first, the starting rates are samples.
2. **New quote**: search, or pick Window / Door / Partition and then the type. Click a design (or drag it onto the sample view). Change the background or upload a site photo, and drag the design into place. Sliding designs have a *Slide open* control.
3. Enter size (feet, mm or inches), quantity and rate. Add to quote, enter the party name and save.
4. On the quotation page:
   - **Print / Save as PDF** (choose "Save as PDF" as the printer).
   - **Download interactive HTML**: one file you can send to the customer, with working sliders for sliding windows. A PDF cannot animate.

The sample view and its photo are for showing the customer; they are not saved with the quote.

## Price calculation

```
area (sqft)    = width(ft) x height(ft)
value          = area x rate x quantity
GST            = sum of values x GST %
total          = sum + GST, rounded to the nearest rupee
```

1 m = 3.28 ft, as in the existing quotations.

## Changing designs

Designs live in `src/lib/catalog.ts`, one line each. The layout language is described at the top of `src/lib/design.ts`, for example `R(F,2.5*C(CL,CR))` is a top light over two shutters.

## Checks

```bash
npm test && npm run lint && npm run typecheck
```

## Limits

There is no login. The app listens only on this computer (127.0.0.1). Add authentication before putting it on a network or the internet.
