import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConvertDto } from './dto/convert.dto';

@Injectable()
export class CurrencyService {
    private readonly apiKey = '4E0VK7BnkdeUuh1vegAt808v2IUjzUR6lxcvBMT2';
    private readonly baseUrl = 'https://api.freecurrencyapi.com/v1';

    constructor(private readonly http: HttpService) { }

    async getLatestRates(base: string) {
        try {
            const url = `${this.baseUrl}/latest`;
            const params: any = { base_currency: base };
            const response$ = this.http.get(url, {
                params,
                headers: { apikey: this.apiKey },
            });
            const { data } = await firstValueFrom(response$);
            return data.data;
        } catch {
            throw new InternalServerErrorException('Failed to fetch latest rates');
        }
    }

    async getHistoricalRates(base: string, date: string) {
        const today = new Date().toISOString().slice(0, 10);
        if (date > today) {
            throw new BadRequestException('Date cannot be in the future');
        }
        try {
            const url = `${this.baseUrl}/historical`; // single-date endpoint[page:2]
            const params: any = { base_currency: base, date };
            const response$ = this.http.get(url, {
                params,
                headers: { apikey: this.apiKey },
            });
            const { data } = await firstValueFrom(response$);
            const key = Object.keys(data.data)[0];
            return data.data[key];
        } catch (error) {
            console.log("error", error);
            throw new InternalServerErrorException(
                'Failed to fetch historical rates',
            );
        }
    }

    async convert(dto: ConvertDto) {
        const { from, to, amount, date } = dto;
        const base = from;
        const rates = date
            ? await this.getHistoricalRates(base, date)
            : await this.getLatestRates(base);
        const rate = rates[to];
        if (!rate) {
            throw new InternalServerErrorException('Unsupported currency');
        }
        return {
            from,
            to,
            amount,
            rate,
            convertedAmount: amount * rate,
            date: date || null,
        };
    }

    async getSupportedCurrencies(base = 'USD') {
        const rates = await this.getLatestRates(base);
        return Object.keys(rates);
    }
}
