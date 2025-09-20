import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Settings } from 'lucide-react';

interface SettingsPanelProps {
  useApiData: boolean;
  onToggleApiData: (enabled: boolean) => void;
}

export function SettingsPanel({ useApiData, onToggleApiData }: SettingsPanelProps) {
  return (
    <div className="financial-card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Settings className="h-4 w-4" />
          <span className="text-sm font-medium">Data Source</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-muted-foreground">Mock</span>
          <Switch 
            checked={useApiData} 
            onCheckedChange={onToggleApiData}
          />
          <span className="text-xs text-muted-foreground">Live API</span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        {useApiData ? 'Using live data from backend API' : 'Using mock data for demonstration'}
      </p>
    </div>
  );
}