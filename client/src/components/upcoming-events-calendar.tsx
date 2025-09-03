import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Zap, Calendar, Clock } from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  type: 'manual' | 'automated';
  description?: string;
  status?: 'scheduled' | 'in-progress' | 'completed';
}

interface AutomatedActivity {
  id: string;
  title: string;
  subtitle: string;
  type: 'automated';
  icon: typeof Zap;
}

// Sample events data
const todayEvents: CalendarEvent[] = [
  {
    id: '1',
    title: 'Talonvest',
    time: '3:30 – 4 PM',
    type: 'manual'
  },
  {
    id: '2', 
    title: 'MF doc',
    time: '4 – 4:30 PM',
    type: 'manual'
  },
  {
    id: '3',
    title: 'Respond on Zapier integration',
    time: '4:30 – 5 PM', 
    type: 'manual'
  },
  {
    id: '4',
    title: 'School enrollment',
    time: '5 – 6 PM',
    type: 'manual'
  }
];

const automatedActivities: AutomatedActivity[] = [
  {
    id: '1',
    title: 'Email scheduled to Jimmy Stevens',
    subtitle: 'In 2 hours',
    type: 'automated',
    icon: Zap
  },
  {
    id: '2',
    title: 'Third follow-up drafted to Sarah Chen',
    subtitle: 'Tomorrow at 9 AM',
    type: 'automated',
    icon: Zap
  },
  {
    id: '3',
    title: 'Property report generation for Riverside Plaza',
    subtitle: 'Tomorrow at 3 PM',
    type: 'automated',
    icon: Zap
  },
  {
    id: '4',
    title: 'Reminder: Loan documents due',
    subtitle: 'In 3 days',
    type: 'automated',
    icon: Zap
  }
];

export function UpcomingEventsCalendar() {
  const [selectedDate] = useState(new Date());
  
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium text-gray-600 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Upcoming events
          </CardTitle>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
          {/* Left Column - Manual Events */}
          <div className="space-y-4">
            <div className="flex items-baseline gap-2 mb-4">
              <h3 className="text-red-500 font-medium text-sm">Today</h3>
              <span className="text-gray-500 text-sm">{formatDate(selectedDate)}</span>
            </div>
            
            <div className="space-y-3">
              {todayEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-2 sm:gap-3">
                  <div className="w-1 h-10 sm:h-12 bg-blue-400 rounded-full flex-shrink-0 mt-1"></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 text-sm leading-tight">
                      {event.title}
                    </h4>
                    <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {event.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Automated Activities */}
          <div className="space-y-4">
            <h3 className="text-gray-700 font-medium text-sm mb-4">Automated Activities</h3>
            
            <div className="space-y-3">
              {automatedActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-2 sm:gap-3">
                  <div className="flex-shrink-0">
                    <Zap className="h-4 w-4 text-blue-500 mt-0.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 text-sm leading-tight">
                      {activity.title}
                    </h4>
                    <p className="text-gray-500 text-xs mt-1">
                      {activity.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default UpcomingEventsCalendar;