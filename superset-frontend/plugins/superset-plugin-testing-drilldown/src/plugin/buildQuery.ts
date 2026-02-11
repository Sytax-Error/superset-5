import { buildQueryContext, QueryFormData } from '@superset-ui/core';

export default function buildQuery(formData: QueryFormData) {
  const isInitialRender = !formData.groupby || formData.groupby.length === 0;

  const combinedColumn =
    formData?.combined_column && formData.combined_column !== 'None'
      ? formData.combined_column
      : null;

  return buildQueryContext(formData, baseQueryObject => {
    let { groupby }: any = baseQueryObject;

    if (isInitialRender) {
      groupby = [formData.cols?.[0]];

      if (combinedColumn) {
        groupby.push(combinedColumn);
      }
    }

    return [
      {
        ...baseQueryObject,
        groupby,
      },
    ];
  });
}
