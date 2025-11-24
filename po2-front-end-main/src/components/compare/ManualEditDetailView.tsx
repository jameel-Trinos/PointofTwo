type ManualEdit = {
  type: string;
  location: string;
  description: string;
  document_a: string;
  document_b: string;
};

type ManualEditDetailViewProps = {
  count: number;
  edits: ManualEdit[];
  onBack: () => void;
};

const ManualEditDetailView = ({ edits }: ManualEditDetailViewProps) => {
  return (
    <div>
      <div className="space-y-4">
        {edits.map((edit, idx) => (
          <div key={idx} className="bg-gray-50 border p-4 rounded-xl space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-800">
                Previously
              </span>
              {/* <span className="text-xs px-3 py-1 rounded-full border border-gray-300 text-gray-600">
                {}
              </span> */}
            </div>
            <div className="text-sm text-gray-600">{edit.document_a}</div>
            <div className="text-sm font-medium text-gray-800 mt-3">
              Currently
            </div>
            <div className="text-sm text-green-600">{edit.document_b}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManualEditDetailView;
