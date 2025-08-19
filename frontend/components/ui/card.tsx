import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

interface CardDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return <div className={`bg-white rounded shadow p-4 ${className || ""}`}>{children}</div>;
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={`p-4 ${className || ""}`}>{children}</div>;
}

export function CardDescription({ children, className }: CardDescriptionProps) {
  return <p className={`text-gray-600 text-sm ${className || ""}`}>{children}</p>;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return <div className={`px-4 py-2 border-b font-semibold ${className || ""}`}>{children}</div>;
}

export function CardTitle({ children, className }: CardTitleProps) {
  return <h2 className={`text-lg font-semibold ${className || ""}`}>{children}</h2>;
}