"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  LayoutGrid,
  Loader2,
  Search,
  Zap,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormError, FormFieldWrapper } from "@/components/shared/FormError";
import {
  workspaceSchema,
  type WorkspaceFormValues,
} from "@/features/home/schemas/login.schema";
import type { WorkspaceFormProps } from "@/features/home/types/login.types";
import { ApiClientError } from "@/lib/api/axios";
import { cn } from "@/lib/utils";

const WorkspaceForm = ({
  companies,
  areas,
  defaultCompanyId,
  onBack,
  onLaunch,
}: WorkspaceFormProps) => {
  const initialCompanyId = React.useMemo(() => {
    if (
      defaultCompanyId &&
      companies.some((company) => company.id === defaultCompanyId)
    ) {
      return defaultCompanyId;
    }
    return companies[0]?.id ?? "";
  }, [companies, defaultCompanyId]);

  const [isCompanyOpen, setIsCompanyOpen] = React.useState(false);
  const [isSectionOpen, setIsSectionOpen] = React.useState(true);
  const [companyQuery, setCompanyQuery] = React.useState("");
  const [sectionQuery, setSectionQuery] = React.useState("");
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: {
      company_id: initialCompanyId,
      area_id: "",
    },
  });

  const selectedCompanyId = useWatch({ control, name: "company_id" });
  const selectedAreaId = useWatch({ control, name: "area_id" });

  const selectedCompany = React.useMemo(
    () => companies.find((company) => company.id === selectedCompanyId) ?? null,
    [companies, selectedCompanyId],
  );

  const companyAreas = React.useMemo(
    () => areas.filter((area) => area.company_id === selectedCompanyId),
    [areas, selectedCompanyId],
  );

  const selectedArea = React.useMemo(
    () => companyAreas.find((area) => area.id === selectedAreaId) ?? null,
    [companyAreas, selectedAreaId],
  );

  const filteredCompanies = React.useMemo(() => {
    const q = companyQuery.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (company) =>
        company.company_name.toLowerCase().includes(q) ||
        company.company_code.toLowerCase().includes(q),
    );
  }, [companies, companyQuery]);

  const filteredAreas = React.useMemo(() => {
    const q = sectionQuery.trim().toLowerCase();
    if (!q) return companyAreas;
    return companyAreas.filter(
      (area) =>
        area.area_name.toLowerCase().includes(q) ||
        area.area_code.toLowerCase().includes(q),
    );
  }, [companyAreas, sectionQuery]);

  const handleSelectCompany = (companyId: string) => {
    setValue("company_id", companyId, { shouldValidate: true });
    setValue("area_id", "", { shouldValidate: false });
    setCompanyQuery("");
    setSectionQuery("");
    setIsCompanyOpen(false);
    setIsSectionOpen(true);
  };

  const handleSelectArea = (areaId: string) => {
    setValue("area_id", areaId, { shouldValidate: true });
    setSectionQuery("");
    setIsSectionOpen(false);
  };

  const handleFormSubmit = async () => {
    if (!selectedCompany || !selectedArea) return;
    setServerError(null);

    try {
      await onLaunch(selectedCompany, selectedArea);
    } catch (error) {
      if (error instanceof ApiClientError || error instanceof Error) {
        setServerError(error.message);
      } else {
        setServerError("Unable to launch workspace. Please try again.");
      }
    }
  };

  return (
    <>
      <CardHeader className="gap-1.5 pb-1">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onBack}
          className="-ml-2 mb-1 w-fit cursor-pointer gap-1 px-2 text-xs font-medium text-primary hover:bg-primary/10 hover:text-primary"
        >
          <ChevronLeft className="size-3.5" />
          <span>Back to login</span>
        </Button>

        <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
          Select Workspace
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground sm:text-sm">
          Choose a company and section to begin
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          noValidate
          className="space-y-4"
        >
          {/* Company Selector */}
          <FormFieldWrapper error={errors.company_id}>
            <Label className="gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Building2 className="size-3.5 text-primary" />
              <span>Company</span>
            </Label>

            <Button
              type="button"
              variant="outline"
              aria-expanded={isCompanyOpen}
              onClick={() => {
                setIsCompanyOpen((prev) => !prev);
                setIsSectionOpen(false);
              }}
              className={cn(
                "h-auto w-full cursor-pointer justify-between rounded-2xl border-border/80 bg-background px-3.5 py-2.5 text-left hover:bg-muted/40",
                isCompanyOpen && "border-primary ring-3 ring-primary/15",
              )}
            >
              {selectedCompany ? (
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                    <Building2 className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {selectedCompany.company_name}
                    </p>
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      Code: {selectedCompany.company_code}
                      {selectedCompany.compliance ? " · Compliance" : ""}
                    </p>
                  </div>
                </div>
              ) : (
                <span className="py-1 text-sm font-normal text-muted-foreground">
                  Select a company
                </span>
              )}

              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                  isCompanyOpen && "rotate-180",
                )}
              />
            </Button>

            {isCompanyOpen && (
              <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-lg">
                <div className="relative border-b border-border/60">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-primary" />
                  <Input
                    type="text"
                    value={companyQuery}
                    onChange={(e) => setCompanyQuery(e.target.value)}
                    placeholder="Search companies..."
                    className="h-10 rounded-none border-0 bg-transparent pl-10 pr-3 text-sm shadow-none focus-visible:ring-0"
                  />
                </div>
                <div className="max-h-52 space-y-0.5 overflow-y-auto p-1.5">
                  {filteredCompanies.length > 0 ? (
                    filteredCompanies.map((company) => {
                      const isSelected = company.id === selectedCompanyId;
                      return (
                        <Button
                          key={company.id}
                          type="button"
                          variant="ghost"
                          onClick={() => handleSelectCompany(company.id)}
                          className={cn(
                            "h-auto w-full cursor-pointer justify-between rounded-xl px-2.5 py-2 text-left",
                            isSelected && "bg-primary/10 hover:bg-primary/15",
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                              <Building2 className="size-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {company.company_name}
                              </p>
                              <p className="truncate text-xs font-normal text-muted-foreground">
                                Code: {company.company_code}
                              </p>
                            </div>
                          </div>
                          {isSelected && (
                            <Check className="size-4 shrink-0 text-primary" />
                          )}
                        </Button>
                      );
                    })
                  ) : (
                    <p className="py-5 text-center text-xs text-muted-foreground">
                      No companies found
                    </p>
                  )}
                </div>
              </div>
            )}
          </FormFieldWrapper>

          {/* Section (Area) Selector */}
          <FormFieldWrapper error={errors.area_id}>
            <Label className="gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <LayoutGrid className="size-3.5 text-primary" />
              <span>Section</span>
            </Label>

            <Button
              type="button"
              variant="outline"
              aria-expanded={isSectionOpen}
              disabled={!selectedCompanyId}
              onClick={() => {
                setIsSectionOpen((prev) => !prev);
                setIsCompanyOpen(false);
              }}
              className={cn(
                "h-auto w-full cursor-pointer justify-between rounded-2xl border-border/80 bg-background px-3.5 py-2.5 text-left hover:bg-muted/40",
                isSectionOpen && "border-primary ring-3 ring-primary/15",
              )}
            >
              {selectedArea ? (
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                    <Zap className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {selectedArea.area_name}
                    </p>
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      Code: {selectedArea.area_code}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5 py-1 text-muted-foreground">
                  <Search className="size-4 shrink-0" />
                  <span className="text-sm font-normal">Select a section</span>
                </div>
              )}

              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                  isSectionOpen && "rotate-180",
                )}
              />
            </Button>

            {isSectionOpen && (
              <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-lg">
                <div className="relative border-b border-border/60">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-primary" />
                  <Input
                    type="text"
                    value={sectionQuery}
                    onChange={(e) => setSectionQuery(e.target.value)}
                    placeholder="Search sections..."
                    className="h-10 rounded-none border-0 bg-transparent pl-10 pr-3 text-sm shadow-none focus-visible:ring-0"
                  />
                </div>
                <div className="max-h-52 space-y-0.5 overflow-y-auto p-1.5">
                  {filteredAreas.length > 0 ? (
                    filteredAreas.map((area, index) => {
                      const isSelected = area.id === selectedAreaId;
                      return (
                        <Button
                          key={area.id}
                          type="button"
                          variant="ghost"
                          onClick={() => handleSelectArea(area.id)}
                          className={cn(
                            "h-auto w-full cursor-pointer justify-between rounded-xl px-2.5 py-2 text-left",
                            isSelected && "bg-primary/10 hover:bg-primary/15",
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={cn(
                                "flex size-9 shrink-0 items-center justify-center rounded-xl text-primary-foreground shadow-xs",
                                index % 2 === 0
                                  ? "bg-primary"
                                  : "bg-primary/85",
                              )}
                            >
                              {index % 2 === 0 ? (
                                <Zap className="size-4" />
                              ) : (
                                <Building2 className="size-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {area.area_name}
                              </p>
                              <p className="truncate text-xs font-normal text-muted-foreground">
                                Code: {area.area_code}
                              </p>
                            </div>
                          </div>
                          {isSelected && (
                            <Check className="size-4 shrink-0 text-primary" />
                          )}
                        </Button>
                      );
                    })
                  ) : (
                    <p className="py-5 text-center text-xs text-muted-foreground">
                      No sections found for this company
                    </p>
                  )}
                </div>
              </div>
            )}
          </FormFieldWrapper>

          <FormError error={serverError} />

          <Button
            type="submit"
            disabled={!selectedCompany || !selectedArea || isSubmitting}
            className="mt-2 h-11 w-full cursor-pointer rounded-xl text-sm font-semibold shadow-md shadow-primary/20"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Launching...</span>
              </>
            ) : (
              <>
                <span>Launch Dashboard</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </>
  );
};

export default WorkspaceForm;
