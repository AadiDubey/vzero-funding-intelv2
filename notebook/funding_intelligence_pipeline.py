# %% [markdown]
# # VZero Labs Funding Intelligence — Data Pipeline
# 
# **Course:** Data Warehousing and Data Mining (CSE 4060) / Business Intelligence and Analytics (CSE 4018)
# 
# **Dataset:** Crunchbase Startup Investments (54,294 companies)
# 
# **Pipeline:**
# 1. Data Cleaning & Preprocessing
# 2. Exploratory Data Analysis
# 3. Feature Engineering
# 4. Classification — Startup Success Prediction
# 5. Clustering — Market Segmentation
# 6. Association Rule Mining — Funding Patterns
# 7. Export Results as JSON for Frontend

# %% [markdown]
# ## 1. Data Loading & Cleaning

# %%
import pandas as pd
import numpy as np
import json
import os
import warnings
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend — no GUI windows
warnings.filterwarnings('ignore')

# Load raw data
df = pd.read_csv('../data/raw/investments_VC.csv', encoding='latin1', low_memory=False)
print(f"Raw dataset: {df.shape[0]} rows, {df.shape[1]} columns")
print(f"Columns: {list(df.columns)}")

# %%
# Fix column names — strip whitespace
df.columns = df.columns.str.strip()

# Fix funding_total_usd — remove commas, spaces, handle dashes
df['funding_total_usd'] = df['funding_total_usd'].astype(str).str.strip()
df['funding_total_usd'] = df['funding_total_usd'].replace(['-', '', 'nan', 'None'], np.nan)
df['funding_total_usd'] = df['funding_total_usd'].str.replace(',', '', regex=False)
df['funding_total_usd'] = pd.to_numeric(df['funding_total_usd'], errors='coerce')

# Parse dates
for col in ['founded_at', 'first_funding_at', 'last_funding_at']:
    df[col] = pd.to_datetime(df[col], errors='coerce')

# Ensure funding round columns are numeric
round_cols = ['seed', 'venture', 'equity_crowdfunding', 'undisclosed', 
              'convertible_note', 'debt_financing', 'angel', 'grant',
              'private_equity', 'post_ipo_equity', 'post_ipo_debt',
              'secondary_market', 'product_crowdfunding',
              'round_A', 'round_B', 'round_C', 'round_D', 
              'round_E', 'round_F', 'round_G', 'round_H']

for col in round_cols:
    df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)

print(f"\nAfter type fixes: {df.shape}")
print(f"\nNull counts for key columns:")
print(df[['status', 'country_code', 'market', 'funding_total_usd']].isnull().sum())

# %%
# Drop rows with missing critical fields
df_clean = df.dropna(subset=['status', 'country_code', 'market']).copy()
print(f"After dropping nulls on status/country/market: {df_clean.shape[0]} rows")
print(f"\nStatus distribution:")
print(df_clean['status'].value_counts())

# %% [markdown]
# ## 2. Feature Engineering

# %%
# Time-based features
df_clean['funding_age_days'] = (df_clean['last_funding_at'] - df_clean['first_funding_at']).dt.days
df_clean['time_to_first_funding'] = (df_clean['first_funding_at'] - df_clean['founded_at']).dt.days

# Fill NaN time features with median
df_clean['funding_age_days'] = df_clean['funding_age_days'].fillna(df_clean['funding_age_days'].median())
df_clean['time_to_first_funding'] = df_clean['time_to_first_funding'].fillna(df_clean['time_to_first_funding'].median())

# Binary flags for funding types
df_clean['has_seed'] = (df_clean['seed'] > 0).astype(int)
df_clean['has_venture'] = (df_clean['venture'] > 0).astype(int)
df_clean['has_angel'] = (df_clean['angel'] > 0).astype(int)
df_clean['has_debt'] = (df_clean['debt_financing'] > 0).astype(int)
df_clean['has_grant'] = (df_clean['grant'] > 0).astype(int)
df_clean['reached_round_A'] = (df_clean['round_A'] > 0).astype(int)
df_clean['reached_round_B'] = (df_clean['round_B'] > 0).astype(int)
df_clean['reached_round_C'] = (df_clean['round_C'] > 0).astype(int)

# Count of funding types used
funding_type_cols = ['seed', 'venture', 'equity_crowdfunding', 'undisclosed',
                     'convertible_note', 'debt_financing', 'angel', 'grant',
                     'private_equity']
df_clean['total_funding_types'] = (df_clean[funding_type_cols] > 0).sum(axis=1)

# Highest round reached
def highest_round(row):
    for r in ['round_H', 'round_G', 'round_F', 'round_E', 'round_D', 'round_C', 'round_B', 'round_A']:
        if row[r] > 0:
            return r.replace('round_', 'Round ')
    if row['venture'] > 0:
        return 'Venture'
    if row['seed'] > 0:
        return 'Seed'
    if row['angel'] > 0:
        return 'Angel'
    return 'Other'

df_clean['highest_round'] = df_clean.apply(highest_round, axis=1)

# Fill funding_total_usd NaN with 0
df_clean['funding_total_usd'] = df_clean['funding_total_usd'].fillna(0)

print(f"Feature engineering complete. Shape: {df_clean.shape}")
print(f"\nNew features: has_seed, has_venture, has_angel, has_debt, has_grant,")
print(f"reached_round_A/B/C, total_funding_types, highest_round,")
print(f"funding_age_days, time_to_first_funding")

# %% [markdown]
# ## 3. Exploratory Data Analysis

# %%
import matplotlib.pyplot as plt
import seaborn as sns

fig, axes = plt.subplots(2, 2, figsize=(14, 10))

# Status distribution
df_clean['status'].value_counts().plot(kind='bar', ax=axes[0, 0], color=['#0d9488', '#10b981', '#ef4444'])
axes[0, 0].set_title('Company Status Distribution')
axes[0, 0].set_ylabel('Count')

# Top 15 markets
df_clean['market'].value_counts().head(15).plot(kind='barh', ax=axes[0, 1], color='#0d9488')
axes[0, 1].set_title('Top 15 Markets by Company Count')
axes[0, 1].invert_yaxis()

# Top 10 countries
df_clean['country_code'].value_counts().head(10).plot(kind='bar', ax=axes[1, 0], color='#0d9488')
axes[1, 0].set_title('Top 10 Countries')
axes[1, 0].set_ylabel('Count')

# Funding distribution (log scale)
df_clean[df_clean['funding_total_usd'] > 0]['funding_total_usd'].apply(np.log10).hist(
    bins=50, ax=axes[1, 1], color='#0d9488', edgecolor='#042f2e')
axes[1, 1].set_title('Funding Distribution (log10 USD)')
axes[1, 1].set_xlabel('log10(Funding USD)')

plt.tight_layout()
plt.savefig('../data/processed/eda_overview.png', dpi=150, bbox_inches='tight')
plt.close('all')  # replace plt.show()
print("EDA plots saved.")

# %% [markdown]
# ## 4. Classification — Startup Success Prediction

# %%
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from xgboost import XGBClassifier
from sklearn.metrics import (classification_report, confusion_matrix, 
                             roc_auc_score, accuracy_score, f1_score,
                             precision_score, recall_score)
from imblearn.over_sampling import SMOTE

# Filter to acquired + closed only
df_clf = df_clean[df_clean['status'].isin(['acquired', 'closed'])].copy()
print(f"Classification dataset: {df_clf.shape[0]} rows")
print(df_clf['status'].value_counts())

# %%
# Encode target: acquired=1, closed=0
df_clf['target'] = (df_clf['status'] == 'acquired').astype(int)

# Encode categorical features
le_market = LabelEncoder()
le_country = LabelEncoder()
df_clf['market_encoded'] = le_market.fit_transform(df_clf['market'])
df_clf['country_encoded'] = le_country.fit_transform(df_clf['country_code'])

# Select features
feature_cols = [
    'funding_total_usd', 'funding_rounds', 'funding_age_days',
    'time_to_first_funding', 'seed', 'venture', 'angel',
    'round_A', 'round_B', 'round_C', 'round_D',
    'has_seed', 'has_venture', 'has_angel', 'has_debt',
    'reached_round_A', 'reached_round_B', 'reached_round_C',
    'total_funding_types', 'market_encoded', 'country_encoded',
    'founded_year'
]

X = df_clf[feature_cols].fillna(0)
y = df_clf['target']

# Scale features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Handle class imbalance with SMOTE
smote = SMOTE(random_state=42)
X_resampled, y_resampled = smote.fit_resample(X_scaled, y)
print(f"\nAfter SMOTE: {len(X_resampled)} samples")
print(f"Class distribution: {pd.Series(y_resampled).value_counts().to_dict()}")

# %%
# Train and evaluate models
models = {
    'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
    'Decision Tree': DecisionTreeClassifier(max_depth=10, random_state=42),
    'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1),
    'XGBoost': XGBClassifier(n_estimators=100, random_state=42, eval_metric='logloss', verbosity=0),
    'SVM (RBF)': SVC(kernel='rbf', probability=True, random_state=42),
    'K-Nearest Neighbors': KNeighborsClassifier(n_neighbors=7),
    'Gaussian Naive Bayes': GaussianNB(),
}

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
results = {}

for name, model in models.items():
    scoring = ['accuracy', 'precision', 'recall', 'f1', 'roc_auc']
    cv_results = cross_validate(model, X_resampled, y_resampled, cv=cv, scoring=scoring)
    
    results[name] = {
        'accuracy': cv_results['test_accuracy'].mean(),
        'precision': cv_results['test_precision'].mean(),
        'recall': cv_results['test_recall'].mean(),
        'f1': cv_results['test_f1'].mean(),
        'roc_auc': cv_results['test_roc_auc'].mean()
    }
    
    print(f"\n{name}:")
    for metric, value in results[name].items():
        print(f"  {metric}: {value:.4f}")

# %%
# Train best model on full data for feature importances and export
best_model_name = max(results, key=lambda k: results[k]['f1'])
print(f"\nBest model by F1: {best_model_name}")

best_model = models[best_model_name]
best_model.fit(X_resampled, y_resampled)

# Feature importances
if hasattr(best_model, 'feature_importances_'):
    importances = best_model.feature_importances_
elif hasattr(best_model, 'coef_'):
    importances = np.abs(best_model.coef_[0])
else:
    importances = np.zeros(len(feature_cols))

feature_importance = sorted(
    zip(feature_cols, importances), 
    key=lambda x: x[1], 
    reverse=True
)

print("\nTop 10 Features:")
for feat, imp in feature_importance[:10]:
    print(f"  {feat}: {imp:.4f}")

# %%
# Confusion matrix for best model (on original unsampled data)
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42, stratify=y)
best_model_eval = models[best_model_name].__class__(**models[best_model_name].get_params())

# Use SMOTE only on training
X_train_sm, y_train_sm = smote.fit_resample(X_train, y_train)
best_model_eval.fit(X_train_sm, y_train_sm)
y_pred = best_model_eval.predict(X_test)

cm = confusion_matrix(y_test, y_pred)
print(f"\nConfusion Matrix ({best_model_name}):")
print(cm)
print(f"\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=['Closed', 'Acquired']))

# Plot confusion matrix
fig, ax = plt.subplots(figsize=(6, 5))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', ax=ax,
            xticklabels=['Closed', 'Acquired'], yticklabels=['Closed', 'Acquired'])
ax.set_xlabel('Predicted')
ax.set_ylabel('Actual')
ax.set_title(f'Confusion Matrix — {best_model_name}')
plt.savefig('../data/processed/confusion_matrix.png', dpi=150, bbox_inches='tight')
plt.close('all')  # replace plt.show()

# %% [markdown]
# ## 5. Clustering — Market Segmentation

# %%
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler as SS

# Aggregate by market
market_agg = df_clean.groupby('market').agg(
    count=('status', 'size'),
    total_funding=('funding_total_usd', 'sum'),
    avg_funding=('funding_total_usd', 'mean'),
    median_funding=('funding_total_usd', 'median'),
    success_rate=('status', lambda x: (x == 'acquired').mean()),
    avg_rounds=('funding_rounds', 'mean'),
    pct_seed=('has_seed', 'mean'),
    pct_venture=('has_venture', 'mean'),
).reset_index()

# Filter to markets with at least 20 companies
market_agg = market_agg[market_agg['count'] >= 20].copy()
print(f"Markets with 20+ companies: {len(market_agg)}")

# %%
# Prepare features for clustering
cluster_features = ['avg_funding', 'success_rate', 'avg_rounds', 'pct_seed', 'pct_venture', 'count']
X_cluster = market_agg[cluster_features].fillna(0)
scaler_cluster = SS()
X_cluster_scaled = scaler_cluster.fit_transform(X_cluster)

# Elbow method
inertias = []
K_range = range(2, 11)
for k in K_range:
    km = KMeans(n_clusters=k, random_state=42, n_init=10)
    km.fit(X_cluster_scaled)
    inertias.append(km.inertia_)

fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(K_range, inertias, 'bo-')
ax.set_xlabel('Number of Clusters (k)')
ax.set_ylabel('Inertia')
ax.set_title('Elbow Method for Optimal k')
plt.savefig('../data/processed/elbow_plot.png', dpi=150, bbox_inches='tight')
plt.close('all')  # replace plt.show()

# %%
# Apply K-Means with chosen k
optimal_k = 5  # Adjust after seeing elbow plot
kmeans = KMeans(n_clusters=optimal_k, random_state=42, n_init=10)
market_agg['cluster'] = kmeans.fit_predict(X_cluster_scaled)

# Characterize clusters
print("Cluster Profiles:")
for c in range(optimal_k):
    cluster_data = market_agg[market_agg['cluster'] == c]
    print(f"\n--- Cluster {c} ({len(cluster_data)} markets) ---")
    print(f"  Avg funding: ${cluster_data['avg_funding'].mean():,.0f}")
    print(f"  Avg success rate: {cluster_data['success_rate'].mean():.2%}")
    print(f"  Avg rounds: {cluster_data['avg_rounds'].mean():.1f}")
    print(f"  Top markets: {', '.join(cluster_data.nlargest(5, 'count')['market'].tolist())}")

# %%
# Visualize clusters (PCA for 2D projection)
from sklearn.decomposition import PCA

pca = PCA(n_components=2)
X_pca = pca.fit_transform(X_cluster_scaled)
market_agg['pca_x'] = X_pca[:, 0]
market_agg['pca_y'] = X_pca[:, 1]

fig, ax = plt.subplots(figsize=(10, 7))
scatter = ax.scatter(market_agg['pca_x'], market_agg['pca_y'],
                     c=market_agg['cluster'], cmap='Set2', 
                     s=market_agg['count'] * 0.5, alpha=0.7, edgecolors='white', linewidth=0.5)

# Label top markets
for _, row in market_agg.nlargest(15, 'count').iterrows():
    ax.annotate(row['market'], (row['pca_x'], row['pca_y']),
                fontsize=7, alpha=0.8)

ax.set_xlabel(f'PC1 ({pca.explained_variance_ratio_[0]:.1%} variance)')
ax.set_ylabel(f'PC2 ({pca.explained_variance_ratio_[1]:.1%} variance)')
ax.set_title('Market Clusters (K-Means, PCA projection)')
plt.colorbar(scatter, label='Cluster')
plt.savefig('../data/processed/cluster_scatter.png', dpi=150, bbox_inches='tight')
plt.close('all')  # replace plt.show()

# %% [markdown]
# ## 6. Association Rule Mining

# %%
from mlxtend.frequent_patterns import apriori, association_rules
from mlxtend.preprocessing import TransactionEncoder

# Create binary transaction data
df_rules = df_clean.copy()

# Bin funding into categories
df_rules['funding_bucket'] = pd.cut(
    df_rules['funding_total_usd'],
    bins=[-1, 100000, 1000000, 10000000, 100000000, float('inf')],
    labels=['<100K', '100K-1M', '1M-10M', '10M-100M', '100M+']
)

# Get top 20 markets and top 10 countries for tractable rules
top_markets = df_rules['market'].value_counts().head(20).index
top_countries = df_rules['country_code'].value_counts().head(10).index

# Build transactions
transactions = []
for _, row in df_rules.iterrows():
    items = set()
    
    # Status
    items.add(f"status:{row['status']}")
    
    # Market (if top 20)
    if row['market'] in top_markets:
        items.add(f"market:{row['market']}")
    
    # Country (if top 10)
    if row['country_code'] in top_countries:
        items.add(f"country:{row['country_code']}")
    
    # Funding bucket
    if pd.notna(row['funding_bucket']):
        items.add(f"funding:{row['funding_bucket']}")
    
    # Funding types
    if row['has_seed']: items.add('has:seed')
    if row['has_venture']: items.add('has:venture')
    if row['has_angel']: items.add('has:angel')
    if row['reached_round_A']: items.add('reached:round_A')
    if row['reached_round_B']: items.add('reached:round_B')
    if row['reached_round_C']: items.add('reached:round_C')
    
    # Rounds
    if row['funding_rounds'] >= 3: items.add('rounds:3+')
    
    transactions.append(list(items))

print(f"Transactions created: {len(transactions)}")

# %%
# Apply Apriori
te = TransactionEncoder()
te_ary = te.fit(transactions).transform(transactions)
df_encoded = pd.DataFrame(te_ary, columns=te.columns_)

frequent_itemsets = apriori(df_encoded, min_support=0.01, use_colnames=True, max_len=4)
print(f"Frequent itemsets found: {len(frequent_itemsets)}")

# Generate rules
rules = association_rules(frequent_itemsets, metric="lift", min_threshold=1.2)
rules = rules.sort_values('lift', ascending=False)

# Filter for interesting rules (consequent contains status)
status_rules = rules[rules['consequents'].apply(lambda x: any('status:' in str(i) for i in x))]
print(f"\nRules with status as consequent: {len(status_rules)}")
print("\nTop 15 rules by lift:")
for _, rule in status_rules.head(15).iterrows():
    ant = ', '.join(sorted(rule['antecedents']))
    con = ', '.join(sorted(rule['consequents']))
    print(f"  {ant} → {con}")
    print(f"    Support: {rule['support']:.3f}, Confidence: {rule['confidence']:.3f}, Lift: {rule['lift']:.3f}")

# %% [markdown]
# ## 4.5. Star Schema Data Warehouse
# Decomposes the flat Crunchbase data into a proper dimensional model.

# %%
# --- ETL Log ---
etl_log = {
    'steps': [],
    'data_quality': {}
}

def log_etl(step, rows_in, rows_out, notes=""):
    etl_log['steps'].append({
        'step': step,
        'rows_in': int(rows_in),
        'rows_out': int(rows_out),
        'rows_dropped': int(rows_in - rows_out),
        'drop_pct': round((rows_in - rows_out) / max(rows_in, 1) * 100, 1),
        'notes': notes
    })
    print(f"  ETL [{step}]: {rows_in} → {rows_out} ({rows_in - rows_out} dropped)")

log_etl("Raw Load", df.shape[0], df.shape[0], "Raw CSV loaded")
log_etl("Null Drop", df.shape[0], df_clean.shape[0], "Dropped rows missing status/country/market")
log_etl("Feature Engineering", df_clean.shape[0], df_clean.shape[0], "Added 12 derived features")

# Data quality metrics
etl_log['data_quality'] = {
    'total_raw_rows': int(df.shape[0]),
    'total_clean_rows': int(df_clean.shape[0]),
    'null_rates': {
        'status': round(df['status'].isnull().mean() * 100, 1),
        'country_code': round(df['country_code'].isnull().mean() * 100, 1),
        'market': round(df['market'].isnull().mean() * 100, 1),
        'funding_total_usd': round(df['funding_total_usd'].isnull().mean() * 100, 1),
        'founded_at': round(df['founded_at'].isnull().mean() * 100, 1),
    },
    'completeness_score': round((1 - df[['status','country_code','market','funding_total_usd']].isnull().any(axis=1).mean()) * 100, 1),
}

# %%
# --- Dimension Tables ---

# dim_market
dim_market = df_clean[['market']].drop_duplicates().reset_index(drop=True)
dim_market['market_id'] = dim_market.index + 1
dim_market = dim_market[['market_id', 'market']]
print(f"dim_market: {len(dim_market)} rows")

# dim_country
dim_country = df_clean[['country_code']].drop_duplicates().reset_index(drop=True)
dim_country['country_id'] = dim_country.index + 1
# Add state_code if available
if 'state_code' in df_clean.columns:
    state_map = df_clean.groupby('country_code')['state_code'].apply(lambda x: x.mode().iloc[0] if len(x.mode()) > 0 else '').to_dict()
    dim_country['top_state'] = dim_country['country_code'].map(state_map).fillna('')
dim_country = dim_country[['country_id', 'country_code']]
print(f"dim_country: {len(dim_country)} rows")

# dim_time
years = df_clean['founded_year'].dropna().unique()
dim_time = pd.DataFrame({'year': sorted([int(y) for y in years if y >= 1990])})
dim_time['time_id'] = dim_time.index + 1
dim_time['decade'] = (dim_time['year'] // 10) * 10
dim_time['era'] = dim_time['year'].apply(
    lambda y: 'Pre-2000' if y < 2000 else '2000-2005' if y < 2005 else '2005-2010' if y < 2010 else '2010+'
)
print(f"dim_time: {len(dim_time)} rows")

# dim_stage
stage_names = ['Seed', 'Angel', 'Venture', 'Round A', 'Round B', 'Round C', 'Round D', 'Round E', 'Round F', 'Round G', 'Round H']
dim_stage = pd.DataFrame({
    'stage_id': range(1, len(stage_names) + 1),
    'stage_name': stage_names,
    'stage_order': range(1, len(stage_names) + 1),
})
print(f"dim_stage: {len(dim_stage)} rows")

# %%
# --- Fact Table ---
market_id_map = dim_market.set_index('market')['market_id'].to_dict()
country_id_map = dim_country.set_index('country_code')['country_id'].to_dict()
time_id_map = dim_time.set_index('year')['time_id'].to_dict()

fact_startup = df_clean.copy()
fact_startup['market_id'] = fact_startup['market'].map(market_id_map)
fact_startup['country_id'] = fact_startup['country_code'].map(country_id_map)
fact_startup['time_id'] = fact_startup['founded_year'].map(time_id_map)
fact_startup['status_encoded'] = fact_startup['status'].map({'acquired': 2, 'operating': 1, 'closed': 0}).fillna(-1).astype(int)

print(f"fact_startup: {len(fact_startup)} rows")

# %%
# --- OLAP Aggregate Cubes ---

# Market × Year cube
agg_market_year = df_clean[df_clean['founded_year'] >= 1995].groupby(['market', 'founded_year']).agg(
    total_funding=('funding_total_usd', 'sum'),
    count=('status', 'size'),
    avg_funding=('funding_total_usd', 'mean'),
    acquired=('status', lambda x: int((x == 'acquired').sum())),
    closed=('status', lambda x: int((x == 'closed').sum())),
).reset_index()
agg_market_year['founded_year'] = agg_market_year['founded_year'].astype(int)
# Filter to top 30 markets
top_30_markets = df_clean['market'].value_counts().head(30).index.tolist()
agg_market_year = agg_market_year[agg_market_year['market'].isin(top_30_markets)]
print(f"agg_market_year: {len(agg_market_year)} rows")

# Country × Stage cube
round_cols_for_cube = ['seed', 'angel', 'venture', 'round_A', 'round_B', 'round_C', 'round_D', 'round_E', 'round_F']
country_stage_rows = []
for _, row in df_clean.iterrows():
    country = row['country_code']
    for stage, col in zip(['Seed', 'Angel', 'Venture', 'Round A', 'Round B', 'Round C', 'Round D', 'Round E', 'Round F'],
                          ['seed', 'angel', 'venture', 'round_A', 'round_B', 'round_C', 'round_D', 'round_E', 'round_F']):
        if row[col] > 0:
            country_stage_rows.append({'country_code': country, 'stage': stage, 'amount': float(row[col]), 'status': row['status']})

df_cs = pd.DataFrame(country_stage_rows)
agg_country_stage = df_cs.groupby(['country_code', 'stage']).agg(
    total_funding=('amount', 'sum'),
    count=('status', 'size'),
    acquired=('status', lambda x: int((x == 'acquired').sum())),
).reset_index()
# Filter to top 15 countries
top_15_countries = df_clean['country_code'].value_counts().head(15).index.tolist()
agg_country_stage = agg_country_stage[agg_country_stage['country_code'].isin(top_15_countries)]
print(f"agg_country_stage: {len(agg_country_stage)} rows")

# Market × Country cube
agg_market_country = df_clean.groupby(['market', 'country_code']).agg(
    total_funding=('funding_total_usd', 'sum'),
    count=('status', 'size'),
    acquired=('status', lambda x: int((x == 'acquired').sum())),
    closed=('status', lambda x: int((x == 'closed').sum())),
).reset_index()
agg_market_country = agg_market_country[
    (agg_market_country['market'].isin(top_30_markets)) &
    (agg_market_country['country_code'].isin(top_15_countries))
]
print(f"agg_market_country: {len(agg_market_country)} rows")

log_etl("Star Schema", df_clean.shape[0], df_clean.shape[0], f"4 dims, 1 fact, 3 cubes")

# %% [markdown]
# ## 5.5. DBSCAN Clustering + Outlier Detection

# %%
from sklearn.cluster import DBSCAN
from sklearn.ensemble import IsolationForest

# Company-level clustering with DBSCAN
dbscan_features = ['funding_total_usd', 'funding_rounds', 'funding_age_days', 'time_to_first_funding']
df_dbscan = df_clean[df_clean['funding_total_usd'] > 0][dbscan_features].fillna(0).copy()

# Log-transform funding for better clustering
df_dbscan['log_funding'] = np.log10(df_dbscan['funding_total_usd'] + 1)
dbscan_cols = ['log_funding', 'funding_rounds', 'funding_age_days', 'time_to_first_funding']

scaler_db = SS()
X_dbscan = scaler_db.fit_transform(df_dbscan[dbscan_cols])

# Run DBSCAN
dbscan = DBSCAN(eps=0.8, min_samples=10)
df_dbscan['dbscan_cluster'] = dbscan.fit_predict(X_dbscan)

n_clusters_db = len(set(df_dbscan['dbscan_cluster'])) - (1 if -1 in df_dbscan['dbscan_cluster'].values else 0)
n_noise = (df_dbscan['dbscan_cluster'] == -1).sum()
print(f"DBSCAN: {n_clusters_db} clusters, {n_noise} noise points ({n_noise/len(df_dbscan)*100:.1f}%)")

for c in sorted(df_dbscan['dbscan_cluster'].unique()):
    label = "Noise" if c == -1 else f"Cluster {c}"
    subset = df_dbscan[df_dbscan['dbscan_cluster'] == c]
    print(f"  {label}: {len(subset)} companies, median funding: ${subset['funding_total_usd'].median():,.0f}")

# %%
# PCA for DBSCAN visualization
pca_db = PCA(n_components=2)
X_pca_db = pca_db.fit_transform(X_dbscan)
df_dbscan['pca_x'] = X_pca_db[:, 0]
df_dbscan['pca_y'] = X_pca_db[:, 1]

# %%
# Isolation Forest for outlier detection
iso_forest = IsolationForest(contamination=0.05, random_state=42, n_jobs=-1)
outlier_features = ['funding_total_usd', 'funding_rounds', 'funding_age_days']
X_outlier = df_clean[outlier_features].fillna(0).values
df_clean['outlier_score'] = iso_forest.fit(X_outlier).decision_function(X_outlier)
df_clean['is_outlier'] = iso_forest.predict(X_outlier) == -1

n_outliers = df_clean['is_outlier'].sum()
print(f"\nIsolation Forest: {n_outliers} outliers ({n_outliers/len(df_clean)*100:.1f}%)")
print(f"Outlier avg funding: ${df_clean[df_clean['is_outlier']]['funding_total_usd'].mean():,.0f}")
print(f"Non-outlier avg funding: ${df_clean[~df_clean['is_outlier']]['funding_total_usd'].mean():,.0f}")

# %% [markdown]
# ## 6.5. Sector Co-occurrence Network

# %%
# Parse category_list for co-occurrence
if 'category_list' in df_clean.columns:
    from collections import Counter
    
    # Parse categories
    all_categories = Counter()
    co_occurrences = Counter()
    
    for cats_str in df_clean['category_list'].dropna():
        cats = [c.strip() for c in str(cats_str).split('|') if c.strip()]
        for c in cats:
            all_categories[c] += 1
        for i, c1 in enumerate(cats):
            for c2 in cats[i+1:]:
                pair = tuple(sorted([c1, c2]))
                co_occurrences[pair] += 1
    
    # Top 50 categories
    top_cats = [c for c, _ in all_categories.most_common(50)]
    
    # Build nodes and edges
    network_nodes = [{'id': c, 'count': all_categories[c]} for c in top_cats]
    network_edges = []
    for (c1, c2), freq in co_occurrences.most_common(500):
        if c1 in top_cats and c2 in top_cats and freq >= 5:
            network_edges.append({'source': c1, 'target': c2, 'weight': freq})
    
    print(f"Sector network: {len(network_nodes)} nodes, {len(network_edges)} edges")
else:
    network_nodes = []
    network_edges = []
    print("category_list column not found — skipping sector network")


# %% [markdown]
# ## 7. Export Results as JSON for Frontend

# %%
os.makedirs('../data/processed', exist_ok=True)

# --- Dashboard Aggregates ---
# Overview stats
overview = {
    'total_companies': int(df_clean.shape[0]),
    'total_funding': float(df_clean['funding_total_usd'].sum()),
    'total_acquired': int((df_clean['status'] == 'acquired').sum()),
    'total_closed': int((df_clean['status'] == 'closed').sum()),
    'total_operating': int((df_clean['status'] == 'operating').sum()),
    'countries': int(df_clean['country_code'].nunique()),
    'markets': int(df_clean['market'].nunique()),
    'success_rate': float((df_clean['status'] == 'acquired').sum() / 
                          df_clean[df_clean['status'].isin(['acquired', 'closed'])].shape[0]),
    'median_funding': float(df_clean[df_clean['funding_total_usd'] > 0]['funding_total_usd'].median()),
    'avg_funding': float(df_clean[df_clean['funding_total_usd'] > 0]['funding_total_usd'].mean()),
}

# By market — top 50
by_market = (df_clean.groupby('market').agg(
    count=('status', 'size'),
    total_funding=('funding_total_usd', 'sum'),
    avg_funding=('funding_total_usd', 'mean'),
    success_rate=('status', lambda x: round((x == 'acquired').sum() / max(x.isin(['acquired', 'closed']).sum(), 1), 3)),
    acquired=('status', lambda x: int((x == 'acquired').sum())),
    closed=('status', lambda x: int((x == 'closed').sum())),
    operating=('status', lambda x: int((x == 'operating').sum())),
).reset_index()
.sort_values('total_funding', ascending=False)
.head(50))

# By country — top 30
by_country = (df_clean.groupby('country_code').agg(
    count=('status', 'size'),
    total_funding=('funding_total_usd', 'sum'),
    avg_funding=('funding_total_usd', 'mean'),
    success_rate=('status', lambda x: round((x == 'acquired').sum() / max(x.isin(['acquired', 'closed']).sum(), 1), 3)),
).reset_index()
.sort_values('total_funding', ascending=False)
.head(30))

# By year
by_year = (df_clean[df_clean['founded_year'].notna() & (df_clean['founded_year'] >= 1995)]
.groupby('founded_year').agg(
    count=('status', 'size'),
    total_funding=('funding_total_usd', 'sum'),
    acquired=('status', lambda x: int((x == 'acquired').sum())),
    closed=('status', lambda x: int((x == 'closed').sum())),
    operating=('status', lambda x: int((x == 'operating').sum())),
).reset_index())
by_year['founded_year'] = by_year['founded_year'].astype(int)

# By funding stage
stages = ['Seed', 'Angel', 'Venture', 'Round A', 'Round B', 'Round C', 'Round D', 'Round E', 'Round F']
stage_data = []
for stage in stages:
    if stage == 'Seed':
        mask = df_clean['seed'] > 0
        amt_col = 'seed'
    elif stage == 'Angel':
        mask = df_clean['angel'] > 0
        amt_col = 'angel'
    elif stage == 'Venture':
        mask = df_clean['venture'] > 0
        amt_col = 'venture'
    else:
        col = 'round_' + stage.split(' ')[1]
        mask = df_clean[col] > 0
        amt_col = col
    
    subset = df_clean[mask]
    stage_data.append({
        'stage': stage,
        'companies_reached': int(mask.sum()),
        'avg_amount': float(subset[amt_col].mean()) if len(subset) > 0 else 0,
        'total_amount': float(subset[amt_col].sum()),
    })

# Funding distribution
bins = [0, 100000, 500000, 1000000, 5000000, 10000000, 50000000, 100000000, float('inf')]
labels = ['<100K', '100K-500K', '500K-1M', '1M-5M', '5M-10M', '10M-50M', '50M-100M', '100M+']
funded = df_clean[df_clean['funding_total_usd'] > 0].copy()
funded['bucket'] = pd.cut(funded['funding_total_usd'], bins=bins, labels=labels)
funding_dist = funded['bucket'].value_counts().sort_index().reset_index()
funding_dist.columns = ['bucket', 'count']
funding_dist['percentage'] = round(funding_dist['count'] / funding_dist['count'].sum() * 100, 1)

dashboard_data = {
    'overview': overview,
    'by_market': by_market.to_dict('records'),
    'by_country': by_country.to_dict('records'),
    'by_year': by_year.to_dict('records'),
    'by_stage': stage_data,
    'funding_distribution': funding_dist.to_dict('records'),
}

with open('../data/processed/dashboard_aggregates.json', 'w') as f:
    json.dump(dashboard_data, f, indent=2, default=str)
print("✓ dashboard_aggregates.json exported")

# %%
# --- Classification Metrics ---
classification_data = {
    'models': [
        {
            'model_name': name,
            'accuracy': round(metrics['accuracy'], 4),
            'precision': round(metrics['precision'], 4),
            'recall': round(metrics['recall'], 4),
            'f1': round(metrics['f1'], 4),
            'roc_auc': round(metrics['roc_auc'], 4),
        }
        for name, metrics in results.items()
    ],
    'best_model': best_model_name,
    'feature_importances': [
        {'feature': feat, 'importance': round(float(imp), 4)}
        for feat, imp in feature_importance
    ],
    'confusion_matrix': cm.tolist(),
    'class_labels': ['Closed', 'Acquired'],
}

with open('../data/processed/classification_metrics.json', 'w') as f:
    json.dump(classification_data, f, indent=2)
print("✓ classification_metrics.json exported")

# %%
# --- Cluster Results ---
cluster_names = {
    0: 'Cluster 0', 1: 'Cluster 1', 2: 'Cluster 2',
    3: 'Cluster 3', 4: 'Cluster 4'
}

# Build cluster descriptions
cluster_data = []
for c in range(optimal_k):
    c_markets = market_agg[market_agg['cluster'] == c]
    cluster_data.append({
        'cluster_id': c,
        'cluster_name': cluster_names.get(c, f'Cluster {c}'),
        'count': int(len(c_markets)),
        'markets': c_markets.nlargest(10, 'count')['market'].tolist(),
        'avg_funding': float(c_markets['avg_funding'].mean()),
        'success_rate': float(c_markets['success_rate'].mean()),
        'avg_rounds': float(c_markets['avg_rounds'].mean()),
        'center_x': float(c_markets['pca_x'].mean()),
        'center_y': float(c_markets['pca_y'].mean()),
    })

# Export scatter points
scatter_points = market_agg[['market', 'pca_x', 'pca_y', 'cluster', 'count', 
                              'avg_funding', 'success_rate']].to_dict('records')

clusters_export = {
    'clusters': cluster_data,
    'scatter_points': scatter_points,
    'pca_variance': pca.explained_variance_ratio_.tolist(),
}

with open('../data/processed/cluster_results.json', 'w') as f:
    json.dump(clusters_export, f, indent=2, default=str)
print("✓ cluster_results.json exported")

# %%
# --- Association Rules ---
rules_export = []
for _, rule in status_rules.head(30).iterrows():
    rules_export.append({
        'antecedents': sorted(list(rule['antecedents'])),
        'consequents': sorted(list(rule['consequents'])),
        'support': round(float(rule['support']), 4),
        'confidence': round(float(rule['confidence']), 4),
        'lift': round(float(rule['lift']), 4),
    })

with open('../data/processed/association_rules.json', 'w') as f:
    json.dump(rules_export, f, indent=2)
print("✓ association_rules.json exported")

# %%
# --- Prediction Lookup ---
# Batch predictions instead of one-by-one
top_pred_markets = le_market.classes_[np.argsort(-np.bincount(df_clf['market_encoded'].values))[:30]]
top_pred_countries = le_country.classes_[np.argsort(-np.bincount(df_clf['country_encoded'].values))[:20]]
funding_buckets = {'<1M': 500000, '1M-10M': 5000000, '10M-50M': 25000000, '50M+': 100000000}
round_options = [1, 2, 3, 5]

# Build all feature vectors at once
keys = []
feat_vectors = []

for market in top_pred_markets:
    m_enc = le_market.transform([market])[0] if market in le_market.classes_ else 0
    for country in top_pred_countries:
        c_enc = le_country.transform([country])[0] if country in le_country.classes_ else 0
        for bucket_name, bucket_val in funding_buckets.items():
            for rounds in round_options:
                feat = np.zeros(len(feature_cols))
                feat[feature_cols.index('funding_total_usd')] = bucket_val
                feat[feature_cols.index('funding_rounds')] = rounds
                feat[feature_cols.index('market_encoded')] = m_enc
                feat[feature_cols.index('country_encoded')] = c_enc
                feat[feature_cols.index('has_seed')] = 1 if rounds >= 1 else 0
                feat[feature_cols.index('has_venture')] = 1 if bucket_val > 1000000 else 0
                feat[feature_cols.index('reached_round_A')] = 1 if rounds >= 2 else 0
                feat[feature_cols.index('reached_round_B')] = 1 if rounds >= 3 else 0
                feat[feature_cols.index('total_funding_types')] = min(rounds, 4)
                feat[feature_cols.index('founded_year')] = 2010

                keys.append(f"{market}|{country}|{bucket_name}|{rounds}")
                feat_vectors.append(feat)

# Single batch prediction
print(f"Predicting {len(keys)} combinations in batch...")
X_pred = scaler.transform(np.array(feat_vectors))
probs = best_model.predict_proba(X_pred)

prediction_lookup = {}
for i, key in enumerate(keys):
    prediction_lookup[key] = {
        'probability_acquired': round(float(probs[i][1]), 3),
        'probability_closed': round(float(probs[i][0]), 3),
    }

with open('../data/processed/prediction_lookup.json', 'w') as f:
    json.dump({
        'lookup': prediction_lookup,
        'markets': list(top_pred_markets),
        'countries': list(top_pred_countries),
        'funding_buckets': list(funding_buckets.keys()),
        'round_options': round_options,
    }, f, indent=2)
print(f"✓ prediction_lookup.json exported ({len(prediction_lookup)} combinations)")

# %%
print("\n" + "="*60)
print("PIPELINE COMPLETE")
print("="*60)
print(f"\nExported files in ../data/processed/:")
for f in sorted(os.listdir('../data/processed')):
    size = os.path.getsize(f'../data/processed/{f}')
    print(f"  {f} ({size/1024:.1f} KB)")
print("\nNext: Copy JSON files to src/data/ in the Next.js project")
