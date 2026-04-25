import * as XLSX from 'xlsx';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { Entity } from '../types/DataTypes';

export const exportReportsToExcel = async (invoices: any[], isShare: boolean = false) => {
    // Map invoices to Excel rows based on requirements:
    // S.no, Shop boy name, Product (Name as Comma Separated Values in case of multiple products), 
    // Total Quantity, Bill amount, Shop Name, Date

    const data = invoices.map((inv, index) => {
        // Attempt to extract product names from invoice details
        let products = '';
        let totalQty = 0;

        // Use sale_invoice_products from the explicit API mapping
        const items: Entity.EntitySaleInvoiceProduct[] = inv.sale_invoice_products || [];
        if (items.length > 0) {
            products = items.map((item) => item.product_name).filter(Boolean).join(', ');
            totalQty = items.reduce((sum, item) => sum + (Number(item.sale_invoice_product_qty) || 0), 0);
        }

        // If we couldn't derive total quantity, fallback to the item_count in SaleInvoice entity
        if (!totalQty) {
            totalQty = inv.sale_invoice_item_count || 0;
        }

        return {
            'S.no': index + 1,
            'Shop boy name': `${inv.sales_person_first_name} ${inv.sales_person_last_name}`.trim(),
            'Product': products || 'N/A', // If products isn't returned correctly we at least have 'N/A'
            'Total Quantity': totalQty,
            'Bill amount': inv.sale_invoice_total_amount,
            'Shop Name': inv.retail_store_name,
            'Date': inv.sale_invoice_date ? inv.sale_invoice_date.split('-').reverse().join('/') : '',
        };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reports');

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

    const dateStr = new Date().toISOString().split('T')[0];
    const fileName = `Sale_Invoices_Report_${dateStr}_${new Date().getTime()}.xlsx`;

    if (Capacitor.isNativePlatform()) {
        try {
            const base64Data = arrayBufferToBase64(excelBuffer);
            const savedFile = await Filesystem.writeFile({
                path: fileName,
                data: base64Data,
                directory: Directory.Cache,
            });

            if (isShare) {
                await Share.share({
                    title: 'Share Reports',
                    url: savedFile.uri,
                    dialogTitle: 'Share Reports Excel',
                });
            } else {
                // We can just fallback to Share even for download on native to ensure the user can save it where they want
                await Share.share({
                    title: 'Download Reports',
                    url: savedFile.uri,
                    dialogTitle: 'Save Reports',
                });
            }
        } catch (error) {
            console.error('Error saving/sharing file natively', error);
            throw error;
        }
    } else {
        // Web
        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);

        if (isShare && navigator.share && navigator.canShare) {
            try {
                const file = new File([blob], fileName, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                if (navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        files: [file],
                        title: 'Reports',
                    });
                } else {
                    downloadWebBlob(url, fileName);
                }
            } catch (e) {
                downloadWebBlob(url, fileName);
            }
        } else {
            downloadWebBlob(url, fileName);
        }
    }
};

const arrayBufferToBase64 = (buffer: ArrayBuffer) => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
};

const downloadWebBlob = (url: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};
