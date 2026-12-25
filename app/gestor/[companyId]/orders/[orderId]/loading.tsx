import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function OrderDetailLoading() {
  return (
    <div className="flex w-full flex-1 flex-col gap-6 p-6 md:p-8">
      <Skeleton className="h-4 w-44" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardContent className="flex items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-6 w-52" />
                <Skeleton className="h-3.5 w-36" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-8 w-40" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b pb-4">
              <Skeleton className="h-5 w-24" />
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-1">
          <Card>
            <CardHeader className="border-b pb-4">
              <Skeleton className="h-5 w-20" />
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-14 w-full" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b pb-4">
              <Skeleton className="h-5 w-24" />
            </CardHeader>
            <CardContent className="space-y-3 pt-5">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}