# VZero Labs — Funding Intelligence

Global startup funding data, analyzed. Built for VZero Labs as a funding intelligence platform for founders and accelerator operators.

## Architecture

```
Python (Jupyter Notebook)          →  JSON exports  →  Next.js (Vercel)
├── Data cleaning                                      ├── Dashboard pages
├── Classification (LR, RF, XGB)                       ├── Interactive charts
├── K-Means Clustering                                 ├── Prediction tool
├── Apriori Association Rules                          └── CDS-styled UI
└── Evaluation metrics
```

## Quick Start

### 1. Python Pipeline (run first)

```bash
cd notebook
pip install -r requirements.txt

# Place the Crunchbase CSV at data/raw/investments_VC.csv
# Then run:
jupyter notebook funding_intelligence_pipeline.py
# Or: python funding_intelligence_pipeline.py
```

This exports JSON files to `data/processed/`.

### 2. Next.js Frontend

```bash
npm install
# Copy JSON files from data/processed/ to src/data/
npm run dev
```

Open http://localhost:3000

### 3. Deploy

```bash
# Push to GitHub → Vercel auto-deploys
git add .
git commit -m "initial commit"
git push origin main
```

## Project Structure

```
├── notebook/                     ← Python ML pipeline
│   ├── funding_intelligence_pipeline.py
│   └── requirements.txt
├── data/
│   ├── raw/                      ← Crunchbase CSV (gitignored)
│   └── processed/                ← JSON exports for frontend
├── src/
│   ├── app/                      ← Next.js pages
│   │   ├── dashboard/            ← BI dashboard pages
│   │   ├── insights/             ← ML insights pages
│   │   └── methodology/          ← Academic context
│   ├── components/               ← Reusable UI components
│   └── lib/                      ← Types, data loaders
├── tailwind.config.ts
└── package.json
```

## Dataset

Crunchbase Startup Investments: 54,294 companies, 39 columns, 115 countries, 753 markets.

Source: https://www.kaggle.com/datasets/arindam235/startup-investments-crunchbase

## Stack

- **Frontend:** Next.js 14, TypeScript, Tailwind CSS, Recharts
- **ML:** Python, scikit-learn, XGBoost, mlxtend
- **Deployment:** Vercel
- **Design:** Constellation Design System (CDS)

## Academic Submissions

- **DWDM (CSE 4060):** Notebook + PPT — classification, clustering, association rules
- **BI&A (CSE 4018):** Website + Report — interactive dashboard, KPIs, drill-downs

---

*Built by VZero Labs — Constellation's R&D and accelerator division.*
