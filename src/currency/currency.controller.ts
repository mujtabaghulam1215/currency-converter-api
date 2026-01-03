import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CurrencyService } from './currency.service';
import { ConvertDto } from './dto/convert.dto';

@Controller('currency')
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  @Get('symbols')
  getSymbols(@Query('base') base = 'USD') {
    return this.currencyService.getSupportedCurrencies(base);
  }

  @Post('convert')
  convert(@Body() dto: ConvertDto) {
    return this.currencyService.convert(dto);
  }
}
