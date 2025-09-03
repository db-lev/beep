import { useQuery } from "@tanstack/react-query";
import { Deal } from "@shared/schema";
import { DealStatusBadge } from "@/components/deal-status-badge";
import { Building2, MapPin, Clock, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";

export default function DealsStaticPage() {
  const [, setLocation] = useLocation();
  
  // Only fetch the deal data
  const { data: deals = [], isLoading } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
  });

  return (
    <div className="flex-1 bg-white overflow-auto">
      {/* Static Header */}
      <div className="border-b bg-white">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-semibold text-gray-900">Active Deals</h1>
          <p className="text-sm text-gray-600 mt-1">
            Your commercial real estate portfolio
          </p>
        </div>
      </div>

      {/* Static Navigation Tabs */}
      <div className="border-b bg-white px-6">
        <nav className="flex gap-8">
          <button className="py-3 border-b-2 border-green-950 text-sm font-medium text-gray-900">
            All Deals
          </button>
          <button className="py-3 border-b-2 border-transparent text-sm text-gray-500 hover:text-gray-700">
            In Progress
          </button>
          <button className="py-3 border-b-2 border-transparent text-sm text-gray-500 hover:text-gray-700">
            Closed
          </button>
        </nav>
      </div>

      {/* Deals Grid with Dynamic Content */}
      <div className="p-6">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white border rounded-lg p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
                <div className="h-6 bg-gray-200 rounded w-20"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deals.map((deal) => (
              <div 
                key={deal.id}
                onClick={() => setLocation(`/deals/${deal.id}`)}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:border-gray-300 hover:shadow-md transition-all cursor-pointer"
              >
                {/* Deal Icon and Title */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 line-clamp-1">
                        {deal.name}
                      </h3>
                      <div className="flex items-start gap-1.5 mt-1">
                        <MapPin className="w-3 h-3 text-gray-400 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {deal.address || "Location TBD"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>

                {/* Status and Activity */}
                <div className="flex items-center justify-between">
                  <DealStatusBadge status={deal.status} />
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>Updated today</span>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-3 gap-2">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Files</p>
                    <p className="text-sm font-medium text-gray-900">12</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Tasks</p>
                    <p className="text-sm font-medium text-gray-900">8</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Team</p>
                    <p className="text-sm font-medium text-gray-900">5</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Static Footer */}
      <div className="px-6 py-4 border-t bg-gray-50">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {deals.length} active deals
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 text-sm border rounded hover:bg-white">
              Previous
            </button>
            <button className="px-3 py-1 text-sm border rounded hover:bg-white">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}