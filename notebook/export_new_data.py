# Run this AFTER running funding_intelligence_pipeline.py in the same Python session,
# OR paste this at the end of funding_intelligence_pipeline.py before the final PIPELINE COMPLETE block.

# %%
# --- Star Schema Export ---
star_schema_export = {
    'dimensions': {
        'dim_market': dim_market.to_dict('records'),
        'dim_country': dim_country.to_dict('records'),
        'dim_time': dim_time.to_dict('records'),
        'dim_stage': dim_stage.to_dict('records'),
    },
    'fact_table': {
        'name': 'fact_startup',
        'rows': len(fact_startup),
        'measures': ['funding_total_usd', 'funding_rounds', 'seed', 'venture', 'angel',
                     'round_A', 'round_B', 'round_C', 'round_D', 'round_E', 'round_F'],
        'foreign_keys': ['market_id', 'country_id', 'time_id'],
    },
    'aggregates': {
        'market_year': {'rows': len(agg_market_year), 'dimensions': ['market', 'year']},
        'country_stage': {'rows': len(agg_country_stage), 'dimensions': ['country', 'stage']},
        'market_country': {'rows': len(agg_market_country), 'dimensions': ['market', 'country']},
    }
}
with open('../data/processed/star_schema.json', 'w') as f:
    json.dump(star_schema_export, f, indent=2, default=str)
print(">> star_schema.json exported")

# %%
# --- OLAP Cube Export ---
olap_export = {
    'market_year': agg_market_year.to_dict('records'),
    'country_stage': agg_country_stage.to_dict('records'),
    'market_country': agg_market_country.to_dict('records'),
    'available_markets': top_30_markets,
    'available_countries': top_15_countries,
    'available_years': sorted([int(y) for y in agg_market_year['founded_year'].unique().tolist()]),
    'available_stages': dim_stage['stage_name'].tolist(),
}
with open('../data/processed/olap_cube.json', 'w') as f:
    json.dump(olap_export, f, indent=2, default=str)
print(">> olap_cube.json exported")

# %%
# --- ETL Log Export ---
with open('../data/processed/etl_log.json', 'w') as f:
    json.dump(etl_log, f, indent=2)
print(">> etl_log.json exported")

# %%
# --- DBSCAN + Outlier Export ---
dbscan_sample = df_dbscan.sample(min(2000, len(df_dbscan)), random_state=42)
dbscan_export = {
    'n_clusters': int(n_clusters_db),
    'n_noise': int(n_noise),
    'total_points': int(len(df_dbscan)),
    'eps': 0.8,
    'min_samples': 10,
    'cluster_profiles': [],
    'scatter_points': dbscan_sample[['pca_x', 'pca_y', 'dbscan_cluster', 'funding_total_usd', 'funding_rounds']].to_dict('records'),
    'pca_variance': pca_db.explained_variance_ratio_.tolist(),
}
for c in sorted(df_dbscan['dbscan_cluster'].unique()):
    subset = df_dbscan[df_dbscan['dbscan_cluster'] == c]
    dbscan_export['cluster_profiles'].append({
        'cluster_id': int(c),
        'label': 'Noise' if c == -1 else f'Cluster {c}',
        'count': int(len(subset)),
        'median_funding': float(subset['funding_total_usd'].median()),
        'avg_rounds': float(subset['funding_rounds'].mean()),
    })

with open('../data/processed/dbscan_results.json', 'w') as f:
    json.dump(dbscan_export, f, indent=2, default=str)
print(f">> dbscan_results.json exported ({len(dbscan_export['scatter_points'])} scatter points)")

# %%
# --- Outlier Export ---
outlier_companies = df_clean[df_clean['is_outlier']][['market', 'country_code', 'funding_total_usd', 'funding_rounds', 'status', 'outlier_score']].copy()
outlier_companies = outlier_companies.sort_values('outlier_score').head(100)
outlier_export = {
    'total_outliers': int(n_outliers),
    'contamination': 0.05,
    'outlier_avg_funding': float(df_clean[df_clean['is_outlier']]['funding_total_usd'].mean()),
    'normal_avg_funding': float(df_clean[~df_clean['is_outlier']]['funding_total_usd'].mean()),
    'outliers_by_status': {k: int(v) for k, v in df_clean[df_clean['is_outlier']]['status'].value_counts().to_dict().items()},
    'outliers_by_market': {k: int(v) for k, v in df_clean[df_clean['is_outlier']]['market'].value_counts().head(15).to_dict().items()},
    'top_outliers': outlier_companies.to_dict('records'),
}
with open('../data/processed/outliers.json', 'w') as f:
    json.dump(outlier_export, f, indent=2, default=str)
print(f">> outliers.json exported ({outlier_export['total_outliers']} outliers)")

# %%
# --- Sector Network Export ---
if network_nodes:
    with open('../data/processed/sector_network.json', 'w') as f:
        json.dump({'nodes': network_nodes, 'edges': network_edges}, f, indent=2)
    print(f">> sector_network.json exported ({len(network_nodes)} nodes, {len(network_edges)} edges)")
