import { buildQueryContext, QueryFormData } from '@superset-ui/core';

export default function buildQuery(formData: QueryFormData) {
  const isInitialRender = !formData.groupby || formData.groupby.length === 0;

  return buildQueryContext(formData, baseQueryObject => [
    {
      ...baseQueryObject,
      groupby: isInitialRender
        ? [formData.cols?.[0]] // ✅ FIRST RENDER
        : formData.groupby, // ✅ DRILLDOWN
    },
  ]);
}
