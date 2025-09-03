import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Toggle } from "@/components/ui/toggle";
import { useLocation } from "wouter";
import { 
  MousePointer, 
  Tag, 
  ToggleLeft, 
  Type, 
  Square, 
  CheckSquare,
  ArrowRight,
  Navigation
} from "lucide-react";

export default function DesignIndexPage() {
  const [, navigate] = useLocation();

  const components = [
    {
      id: "button",
      title: "Button",
      description: "Interactive elements that trigger actions",
      icon: MousePointer,
      path: "/design/button",
      preview: <Button size="sm">Button</Button>
    },
    {
      id: "badge",
      title: "Badge", 
      description: "Small status descriptors for UI elements",
      icon: Tag,
      path: "/design/badge",
      preview: <Badge>Badge</Badge>
    },
    {
      id: "toggle",
      title: "Toggle",
      description: "Switch between two states",
      icon: ToggleLeft,
      path: "/design/toggle", 
      preview: <Toggle size="sm">Toggle</Toggle>
    },
    {
      id: "header",
      title: "Header",
      description: "Navigation patterns and header components",
      icon: Navigation,
      path: "/design/header",
      preview: <div className="flex gap-1"><Button variant="secondary" size="sm">Overview</Button><Button variant="ghost" size="sm">Settings</Button></div>
    },
    {
      id: "input",
      title: "Input",
      description: "Text input fields and form controls",
      icon: Type,
      path: "/design/input",
      preview: <div className="text-xs text-muted-foreground">Coming Soon</div>
    },
    {
      id: "card",
      title: "Card",
      description: "Container for grouping related content",
      icon: Square,
      path: "/design/card",
      preview: <div className="text-xs text-muted-foreground">Coming Soon</div>
    },
    {
      id: "checkbox",
      title: "Checkbox",
      description: "Selection controls for forms",
      icon: CheckSquare,
      path: "/design/checkbox",
      preview: <div className="text-xs text-muted-foreground">Coming Soon</div>
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="px-6 py-8">
          <div className="max-w-4xl">
            <h1 className="text-4xl font-bold text-foreground mb-2">Lev Design System</h1>
            <p className="text-lg text-muted-foreground">
              A comprehensive collection of reusable components built on ShadCN with custom extensions for our CRE platform.
            </p>
          </div>
        </div>
      </div>

      {/* Components Grid */}
      <div className="px-6 py-8">
        <div className="max-w-4xl">
          <h2 className="text-2xl font-semibold text-foreground mb-6">Components</h2>
          <div className="grid grid-cols-3 gap-6">
            {components.map((component) => {
              const Icon = component.icon;
              const isComingSoon = component.preview.props?.children === "Coming Soon";
              
              return (
                <Card 
                  key={component.id}
                  className={`cursor-pointer transition-all hover:shadow-md border ${
                    isComingSoon ? 'opacity-60 cursor-not-allowed' : 'hover:border-ring'
                  }`}
                  onClick={() => !isComingSoon && navigate(component.path)}
                  data-testid={`component-card-${component.id}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-muted rounded-md">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{component.title}</CardTitle>
                      </div>
                      {!isComingSoon && (
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <CardDescription className="text-sm">
                      {component.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-center py-6 bg-muted/20 rounded-md border-2 border-dashed border-muted">
                      {component.preview}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}