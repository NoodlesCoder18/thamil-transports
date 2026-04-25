import React from 'react';
import { Wrench } from 'lucide-react';

const Maintenance: React.FC = () => {
  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Wrench className="h-7 w-7 text-slate-400" />
        </div>
        <h3 className="text-base font-semibold text-slate-600 mb-1">Maintenance</h3>
        <p className="text-slate-400 text-sm">Coming soon</p>
      </div>
    </div>
  );
};

export default Maintenance;
